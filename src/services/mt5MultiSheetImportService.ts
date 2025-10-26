import { supabase } from '../lib/supabase';
import { MT5Deal, MT5Order, MT5Position } from '../utils/mt5Parser';

export const mt5MultiSheetImportService = {
  async importToDatabase(
    userId: string,
    deals: MT5Deal[],
    orders: MT5Order[],
    positions: MT5Position[],
    filename: string
  ): Promise<{ success: boolean; error?: string }> {
    console.log('[MT5 Multi-Sheet Import] ========================================');
    console.log('[MT5 Multi-Sheet Import] ⚠️ ONLY PROCESSING POSITIONS SHEET');
    console.log('[MT5 Multi-Sheet Import] User ID:', userId);
    console.log('[MT5 Multi-Sheet Import] Deals:', deals.length, '(will be SKIPPED if 0)');
    console.log('[MT5 Multi-Sheet Import] Orders:', orders.length, '(will be SKIPPED if 0)');
    console.log('[MT5 Multi-Sheet Import] Positions:', positions.length, '(ONLY THIS IS PROCESSED)');
    console.log('[MT5 Multi-Sheet Import] ========================================');

    try {
      // STEP 1: Delete old data (ONLY positions related)
      console.log('[MT5 Multi-Sheet Import] Deleting old Positions data...');

      await Promise.all([
        supabase.from('mt5_positions').delete().eq('user_id', userId),
        supabase.from('journal_history').delete().eq('user_id', userId),
      ]);

      // Only delete deals/orders if we're actually importing them
      if (deals.length > 0) {
        await supabase.from('mt5_deals').delete().eq('user_id', userId);
      }
      if (orders.length > 0) {
        await supabase.from('mt5_orders').delete().eq('user_id', userId);
      }

      console.log('[MT5 Multi-Sheet Import] ✓ Old data deleted');

      // STEP 2: Import Deals (SKIP if empty - which is the normal case now)
      if (deals.length > 0) {
        console.log('[MT5 Multi-Sheet Import] ⚠️ WARNING: Importing deals (this should normally be 0)...');
        const dealsData = deals.map(deal => ({
          user_id: userId,
          time: deal.time,
          deal_id: deal.deal_id,
          symbol: deal.symbol,
          type: deal.type,
          direction: deal.direction,
          volume: deal.volume,
          price: deal.price,
          order_id: deal.order_id,
          commission: deal.commission || 0,
          fee: deal.fee || 0,
          swap: deal.swap || 0,
          profit: deal.profit || 0,
          balance: deal.balance || 0,
          comment: deal.comment,
        }));

        const BATCH_SIZE = 500;
        for (let i = 0; i < dealsData.length; i += BATCH_SIZE) {
          const batch = dealsData.slice(i, i + BATCH_SIZE);
          const { error } = await supabase.from('mt5_deals').insert(batch);
          if (error) {
            console.error('[MT5 Multi-Sheet Import] Error inserting deals batch:', error);
            throw error;
          }
        }
        console.log('[MT5 Multi-Sheet Import] ✓ Deals imported:', deals.length);
      } else {
        console.log('[MT5 Multi-Sheet Import] ✓ Deals: SKIPPED (0 records - as expected)');
      }

      // STEP 3: Import Orders (SKIP if empty - which is the normal case now)
      if (orders.length > 0) {
        console.log('[MT5 Multi-Sheet Import] ⚠️ WARNING: Importing orders (this should normally be 0)...');
        const ordersData = orders.map(order => ({
          user_id: userId,
          open_time: order.open_time,
          order_id: order.order_id,
          symbol: order.symbol,
          type: order.type,
          volume: order.volume,
          price: order.price,
          sl: order.sl,
          tp: order.tp,
          time: order.time,
          state: order.state,
          comment: order.comment,
        }));

        const BATCH_SIZE = 500;
        for (let i = 0; i < ordersData.length; i += BATCH_SIZE) {
          const batch = ordersData.slice(i, i + BATCH_SIZE);
          const { error } = await supabase.from('mt5_orders').insert(batch);
          if (error) {
            console.error('[MT5 Multi-Sheet Import] Error inserting orders batch:', error);
            throw error;
          }
        }
        console.log('[MT5 Multi-Sheet Import] ✓ Orders imported:', orders.length);
      } else {
        console.log('[MT5 Multi-Sheet Import] ✓ Orders: SKIPPED (0 records - as expected)');
      }

      // STEP 4: Import Positions (MOST IMPORTANT - THIS IS THE ONLY DATA WE PROCESS!)
      if (positions.length > 0) {
        console.log('[MT5 Multi-Sheet Import] Importing positions (FOR STATISTICS)...');
        const positionsData = positions.map(pos => ({
          user_id: userId,
          position_id: pos.position_id,
          symbol: pos.symbol,
          type: pos.type,
          open_time: pos.open_time,
          close_time: pos.close_time,
          volume: pos.volume,
          open_price: pos.open_price,
          close_price: pos.close_price,
          sl: pos.sl,
          tp: pos.tp,
          profit: pos.profit,
          pips: pos.pips,
          kfp: pos.kfp,
          commission: pos.commission,
          swap: pos.swap,
        }));

        const BATCH_SIZE = 500;
        for (let i = 0; i < positionsData.length; i += BATCH_SIZE) {
          const batch = positionsData.slice(i, i + BATCH_SIZE);
          const { error } = await supabase.from('mt5_positions').insert(batch);
          if (error) {
            console.error('[MT5 Multi-Sheet Import] Error inserting positions batch:', error);
            throw error;
          }
        }
        console.log('[MT5 Multi-Sheet Import] ✓ Positions imported to mt5_positions:', positions.length);

        // STEP 5: Also copy Positions to journal_history for backward compatibility
        console.log('[MT5 Multi-Sheet Import] Copying positions to journal_history for backward compatibility...');

        // Delete old journal_history data
        await supabase.from('journal_history').delete().eq('user_id', userId);

        const journalData = positions.map(pos => {
          const openDateTime = pos.open_time ? new Date(pos.open_time) : new Date();
          const date = openDateTime.toISOString().split('T')[0];
          const time = openDateTime.toTimeString().split(' ')[0];

          return {
            user_id: userId,
            date: date,
            time: time,
            symbol: pos.symbol,
            type: pos.type,
            lot_size: pos.volume,
            entry_price: pos.open_price,
            sl: pos.sl,
            tp: pos.tp,
            profit: pos.profit,
            pips: pos.pips,
            balance: 0,
            commission: pos.commission,
            swap: pos.swap,
            position_id: pos.position_id,
            close_time: pos.close_time,
            close_price: pos.close_price,
            note: 'Imported from MT5 Positions sheet',
          };
        });

        for (let i = 0; i < journalData.length; i += BATCH_SIZE) {
          const batch = journalData.slice(i, i + BATCH_SIZE);
          const { error } = await supabase.from('journal_history').insert(batch);
          if (error) {
            console.error('[MT5 Multi-Sheet Import] Error inserting journal_history batch:', error);
            throw error;
          }
        }
        console.log('[MT5 Multi-Sheet Import] ✓ Positions copied to journal_history:', positions.length);
      }

      console.log('[MT5 Multi-Sheet Import] ========================================');
      console.log('[MT5 Multi-Sheet Import] SUCCESS!');
      console.log('[MT5 Multi-Sheet Import] ========================================');

      return { success: true };
    } catch (error) {
      console.error('[MT5 Multi-Sheet Import] FAILED:', error);
      return {
        success: false,
        error: `Import failed: ${(error as Error).message}`,
      };
    }
  },
};
