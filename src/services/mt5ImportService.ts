import { supabase } from '../lib/supabase';
import { MT5Trade } from '../utils/mt5Parser';

export interface ImportLogData {
  user_id: string;
  filename: string;
  total_trades: number;
  imported_trades: number;
  file_size: number;
  status: 'success' | 'failed' | 'pending';
  error_message?: string;
}

export const mt5ImportService = {
  async importTradesToDatabase(
    userId: string,
    trades: MT5Trade[],
    filename: string,
    fileSize: number
  ): Promise<{ success: boolean; error?: string; importedCount: number }> {
    console.log('[MT5ImportService] ========================================');
    console.log('[MT5ImportService] importTradesToDatabase STARTED');
    console.log('[MT5ImportService] User ID:', userId);
    console.log('[MT5ImportService] Trades count:', trades.length);
    console.log('[MT5ImportService] Filename:', filename);
    console.log('[MT5ImportService] File size:', (fileSize / 1024 / 1024).toFixed(2), 'MB');
    console.log('[MT5ImportService] ========================================');

    let importedCount = 0;
    let importLogId: string | null = null;

    try {
      // STEP 1: DELETE ALL OLD DATA FOR THIS USER
      console.log('[MT5ImportService] DELETING OLD DATA for user:', userId);

      // Delete from journal_history
      const { error: deleteError, count: deletedCount } = await supabase
        .from('journal_history')
        .delete()
        .eq('user_id', userId);

      if (deleteError) {
        console.error('[MT5ImportService] Error deleting old data from journal_history:', deleteError);
        return {
          success: false,
          error: `Gagal menghapus data lama: ${deleteError.message}`,
          importedCount: 0,
        };
      }

      console.log('[MT5ImportService] ✓ Old data deleted from journal_history. Rows removed:', deletedCount || 0);

      // Delete from mt5_positions
      const { error: deletePosError, count: deletedPosCount } = await supabase
        .from('mt5_positions')
        .delete()
        .eq('user_id', userId);

      if (deletePosError) {
        console.error('[MT5ImportService] Error deleting old data from mt5_positions:', deletePosError);
        return {
          success: false,
          error: `Gagal menghapus data lama: ${deletePosError.message}`,
          importedCount: 0,
        };
      }

      console.log('[MT5ImportService] ✓ Old data deleted from mt5_positions. Rows removed:', deletedPosCount || 0);

      // Also delete old summary
      const { error: summaryDeleteError } = await supabase
        .from('journal_summary')
        .delete()
        .eq('user_id', userId);

      if (summaryDeleteError) {
        console.warn('[MT5ImportService] Warning: Could not delete old summary:', summaryDeleteError);
      }

      // STEP 2: CREATE IMPORT LOG
      console.log('[MT5ImportService] Creating import log...');
      const logEntry: ImportLogData = {
        user_id: userId,
        filename,
        total_trades: trades.length,
        imported_trades: 0,
        file_size: fileSize,
        status: 'pending',
      };

      const { data: logData, error: logError } = await supabase
        .from('import_logs')
        .insert([logEntry])
        .select()
        .single();

      if (logError) {
        console.error('[MT5ImportService] Error creating import log:', logError);
      } else {
        importLogId = logData?.id;
        console.log('[MT5ImportService] Import log created:', importLogId);
      }

      // STEP 3: IMPORT ALL NEW TRADES (no duplicate checking since we deleted everything)
      console.log('[MT5ImportService] Preparing to import', trades.length, 'trades...');

      if (trades.length === 0) {
        await this.updateImportLog(importLogId, {
          status: 'failed',
          error_message: 'Tidak ada data trades untuk diimport',
          imported_trades: 0,
        });

        return {
          success: false,
          error: 'Tidak ada data trades untuk diimport.',
          importedCount: 0,
        };
      }

      // Ensure userId is a valid UUID string
      const userIdString = String(userId).trim();
      console.log('[MT5ImportService] Using user_id:', userIdString);

      // Prepare entries for journal_history (old table for backward compatibility)
      const journalEntries = trades.map((trade) => ({
        user_id: userIdString,
        date: trade.date,
        time: trade.time,
        symbol: trade.symbol,
        type: trade.type,
        lot_size: trade.lot_size,
        entry_price: trade.entry_price,
        sl: trade.sl,
        tp: trade.tp,
        profit: trade.profit,
        pips: trade.pips,
        kfp: trade.kfp,
        balance: trade.balance,
        rr: trade.rr,
        commission: trade.commission,
        swap: trade.swap,
        position_id: trade.position_id,
        close_time: trade.close_time,
        close_price: trade.close_price,
        note: 'Imported from MT5',
      }));

      // Prepare entries for mt5_positions (new table - MAIN TABLE)
      const positionEntries = trades.map((trade) => ({
        user_id: userIdString,
        import_log_id: importLogId, // Link to import log for tracking
        position_id: trade.position_id || `POS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        symbol: trade.symbol,
        type: trade.type,
        open_time: trade.date, // open_time as timestamp
        close_time: trade.close_time,
        volume: trade.lot_size,
        open_price: trade.entry_price,
        close_price: trade.close_price,
        sl: trade.sl,
        tp: trade.tp,
        profit: trade.profit,
        pips: trade.pips,
        kfp: trade.kfp,
        commission: trade.commission,
        swap: trade.swap,
        comment: 'Imported from MT5',
      }));

      console.log('[MT5ImportService] Starting batch insert for', journalEntries.length, 'entries to BOTH tables...');

      // Use larger batch size for better performance with large files
      const BATCH_SIZE = 1000;
      const totalBatches = Math.ceil(journalEntries.length / BATCH_SIZE);
      let totalInserted = 0;

      for (let i = 0; i < totalBatches; i++) {
        const start = i * BATCH_SIZE;
        const end = Math.min(start + BATCH_SIZE, journalEntries.length);
        const journalBatch = journalEntries.slice(start, end);
        const positionBatch = positionEntries.slice(start, end);

        console.log(`[MT5ImportService] Inserting batch ${i + 1}/${totalBatches} (${journalBatch.length} entries)...`);

        // Log first entry for debugging
        if (i === 0) {
          console.log('[MT5ImportService] First journal entry sample:', {
            user_id: journalBatch[0].user_id,
            user_id_type: typeof journalBatch[0].user_id,
            date: journalBatch[0].date,
            symbol: journalBatch[0].symbol
          });
          console.log('[MT5ImportService] First position entry sample:', {
            user_id: positionBatch[0].user_id,
            position_id: positionBatch[0].position_id,
            symbol: positionBatch[0].symbol
          });
        }

        // INSERT TO journal_history (backward compatibility)
        const { data: journalData, error: journalError } = await supabase
          .from('journal_history')
          .insert(journalBatch)
          .select();

        if (journalError) {
          console.error(`[MT5ImportService] Batch ${i + 1} journal_history insert error:`, journalError);
          await this.updateImportLog(importLogId, {
            status: 'failed',
            error_message: `Error pada batch ${i + 1} (journal_history): ${journalError.message}`,
            imported_trades: totalInserted,
          });

          return {
            success: false,
            error: `Error menyimpan data pada batch ${i + 1}: ${journalError.message}`,
            importedCount: totalInserted,
          };
        }

        console.log(`[MT5ImportService] ✓ Batch ${i + 1} inserted to journal_history`);

        // INSERT TO mt5_positions (MAIN TABLE)
        const { data: posData, error: posError } = await supabase
          .from('mt5_positions')
          .insert(positionBatch)
          .select();

        if (posError) {
          console.error(`[MT5ImportService] Batch ${i + 1} mt5_positions insert error:`, posError);
          console.error('[MT5ImportService] Error details:', JSON.stringify(posError, null, 2));
          await this.updateImportLog(importLogId, {
            status: 'failed',
            error_message: `Error pada batch ${i + 1} (mt5_positions): ${posError.message}`,
            imported_trades: totalInserted,
          });

          return {
            success: false,
            error: `Error menyimpan data pada batch ${i + 1}: ${posError.message}`,
            importedCount: totalInserted,
          };
        }

        console.log(`[MT5ImportService] ✓ Batch ${i + 1} inserted to mt5_positions`);

        totalInserted += posData?.length || 0;
        console.log(`[MT5ImportService] Batch ${i + 1} completed. Total inserted: ${totalInserted}`);

        if (i < totalBatches - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      importedCount = totalInserted;
      console.log('[MT5ImportService] All batches completed. Total inserted:', importedCount);

      console.log('[MT5ImportService] Updating import log to success...');
      await this.updateImportLog(importLogId, {
        status: 'success',
        imported_trades: importedCount,
      });

      console.log('[MT5ImportService] Calculating statistics...');
      await this.calculateStatistics(userId);
      console.log('[MT5ImportService] Statistics calculated successfully');

      console.log('[MT5ImportService] importTradesToDatabase COMPLETED SUCCESSFULLY');
      return {
        success: true,
        importedCount,
      };
    } catch (error) {
      console.error('[MT5ImportService] EXCEPTION in importTradesToDatabase:', error);
      console.error('[MT5ImportService] Exception stack:', (error as Error).stack);

      await this.updateImportLog(importLogId, {
        status: 'failed',
        error_message: (error as Error).message,
        imported_trades: importedCount,
      });

      return {
        success: false,
        error: `Error: ${(error as Error).message}`,
        importedCount,
      };
    }
  },

  async getExistingTrades(userId: string): Promise<MT5Trade[]> {
    try {
      const { data, error } = await supabase
        .from('journal_history')
        .select('date, time, symbol, type, lot_size, profit')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching existing trades:', error);
        return [];
      }

      return (data || []).map((trade) => ({
        date: trade.date,
        time: trade.time || '',
        symbol: trade.symbol,
        type: trade.type,
        lot_size: trade.lot_size,
        profit: trade.profit,
        pips: 0,
        balance: 0,
      }));
    } catch (error) {
      console.error('Error in getExistingTrades:', error);
      return [];
    }
  },

  filterDuplicateTrades(newTrades: MT5Trade[], existingTrades: MT5Trade[]): MT5Trade[] {
    return newTrades.filter((newTrade) => {
      const isDuplicate = existingTrades.some(
        (existing) =>
          existing.date === newTrade.date &&
          existing.symbol === newTrade.symbol &&
          existing.type === newTrade.type &&
          Math.abs(existing.profit - newTrade.profit) < 0.01
      );
      return !isDuplicate;
    });
  },

  async updateImportLog(
    logId: string | null,
    updates: {
      status?: 'success' | 'failed' | 'pending';
      error_message?: string;
      imported_trades?: number;
    }
  ): Promise<void> {
    if (!logId) return;

    try {
      await supabase
        .from('import_logs')
        .update(updates)
        .eq('id', logId);
    } catch (error) {
      console.error('Error updating import log:', error);
    }
  },

  async getImportHistory(userId: string, limit: number = 10) {
    try {
      const { data, error } = await supabase
        .from('import_logs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return { success: true, data: data || [] };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
        data: [],
      };
    }
  },

  async deleteImportBatch(importLogId: string, userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('[MT5ImportService] deleteImportBatch STARTED');
      console.log('[MT5ImportService] Import Log ID:', importLogId);
      console.log('[MT5ImportService] User ID:', userId);

      // Verify import log exists
      const { data: logData, error: logError } = await supabase
        .from('import_logs')
        .select('id, filename, created_at')
        .eq('id', importLogId)
        .eq('user_id', userId)
        .single();

      if (logError || !logData) {
        console.error('[MT5ImportService] Import log not found:', logError);
        return { success: false, error: 'Import log tidak ditemukan' };
      }

      console.log('[MT5ImportService] Deleting file:', logData.filename);

      // Delete from mt5_positions using import_log_id (CASCADE will work)
      const { error: deletePosError, count: deletedPosCount } = await supabase
        .from('mt5_positions')
        .delete()
        .eq('import_log_id', importLogId);

      if (deletePosError) {
        console.error('[MT5ImportService] Error deleting from mt5_positions:', deletePosError);
        return { success: false, error: deletePosError.message };
      }

      console.log('[MT5ImportService] ✓ Deleted', deletedPosCount || 0, 'positions');

      // Delete from journal_history (time-based for backward compatibility)
      const importTime = new Date(logData.created_at || new Date());
      const timeWindow = 60000; // 1 minute window

      const startTime = new Date(importTime.getTime() - timeWindow);
      const endTime = new Date(importTime.getTime() + timeWindow);

      const { error: deleteJournalError, count: deletedJournalCount } = await supabase
        .from('journal_history')
        .delete()
        .eq('user_id', userId)
        .gte('created_at', startTime.toISOString())
        .lte('created_at', endTime.toISOString())
        .eq('note', 'Imported from MT5');

      if (deleteJournalError) {
        console.warn('[MT5ImportService] Warning deleting from journal_history:', deleteJournalError);
      } else {
        console.log('[MT5ImportService] ✓ Deleted', deletedJournalCount || 0, 'journal entries');
      }

      // Delete import log (will CASCADE delete mt5_positions if not done above)
      const { error: deleteLogError } = await supabase
        .from('import_logs')
        .delete()
        .eq('id', importLogId);

      if (deleteLogError) {
        console.error('[MT5ImportService] Error deleting import log:', deleteLogError);
        return { success: false, error: deleteLogError.message };
      }

      console.log('[MT5ImportService] ✓ Import log deleted');

      // Recalculate statistics
      await this.calculateStatistics(userId);
      console.log('[MT5ImportService] ✓ Statistics recalculated');

      console.log('[MT5ImportService] deleteImportBatch COMPLETED SUCCESSFULLY');
      return { success: true };
    } catch (error) {
      console.error('[MT5ImportService] EXCEPTION in deleteImportBatch:', error);
      return { success: false, error: (error as Error).message };
    }
  },

  async calculateStatistics(userId: string): Promise<void> {
    try {
      console.log('[MT5ImportService] Calling calculate_journal_statistics RPC...');

      const { data, error } = await supabase.rpc('calculate_journal_statistics', {
        p_user_id: userId,
      });

      if (error) {
        console.error('[MT5ImportService] RPC error:', error);
        throw error;
      }

      console.log('[MT5ImportService] RPC result:', data);
    } catch (error) {
      console.error('[MT5ImportService] Error calculating statistics:', error);
      throw error;
    }
  },

  async getStatistics(userId: string) {
    try {
      const { data, error } = await supabase
        .from('journal_summary')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        if (error.code === 'PGRST116') {
          return { success: true, data: null };
        }
        throw error;
      }

      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
        data: null,
      };
    }
  },
};
