import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Member {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  member_type: 'regular' | 'pro' | 'advance' | 'priority' | 'admin';
  registration_date: string;
  last_login: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  is_suspended?: boolean;
  suspension_reason?: string | null;
  suspended_at?: string | null;
  membership_activated_at?: string | null;
  membership_expires_at?: string | null;
  membership_duration_days?: number | null;
  auto_downgrade_enabled?: boolean;
}

export interface MembershipHistory {
  id: string;
  member_id: string;
  action: 'upgraded' | 'downgraded' | 'extended' | 'expired' | 'activated' | 'lifetime_set';
  from_type: 'regular' | 'pro' | 'advance' | 'priority' | 'admin';
  to_type: 'regular' | 'pro' | 'advance' | 'priority' | 'admin';
  duration_days: number | null;
  activated_at: string | null;
  expires_at: string | null;
  performed_by: string;
  notes: string | null;
  created_at: string;
}

// Trading Account interface
export interface TradingAccount {
  id: string;
  member_id: string;
  account_name: string;
  broker: string;
  account_identifier: string;
  initial_balance: number;
  created_at: string;
  updated_at: string;
}

// Journal Entry interface
export interface JournalEntry {
  id: string;
  user_email: string;
  trading_account_id: string;
  date: string;
  time?: string | null;
  timezone?: string | null;
  pair_currency: string;
  lot_size: number;
  balance: number;
  entry: 'Buy' | 'Sell';
  pnl_pips: number;
  pnl_dollar: number;
  current_balance: number;
  link: string | null;
  method: string;
  strategy: 'Gambling' | 'Scalping' | 'Swing' | 'Intraday';
  status: 'SL' | 'TP' | 'BE' | 'CL' | 'CP';
  reason: string;
  created_at: string;
  updated_at: string;
}

// Auth functions
export const authService = {
  // Register new member
  async registerMember(email: string, password: string, fullName: string = '', broker: string = '', accountId: string = '') {
    try {
      // Check if email already exists
      const { data: existingMembers, error: checkError } = await supabase
        .from('members')
        .select('id')
        .eq('email', email);

      if (checkError) {
        throw new Error(checkError.message);
      }

      if (existingMembers && existingMembers.length > 0) {
        throw new Error('Email sudah terdaftar');
      }

      // Hash password (in production, use proper hashing)
      const passwordHash = btoa(password); // Simple base64 encoding for demo
      
      const { data: newMember, error: memberError } = await supabase
        .from('members')
        .insert([
          {
            email,
            password_hash: passwordHash,
            full_name: fullName,
            member_type: 'regular',
            is_active: false // Set to inactive by default - requires admin approval
          }
        ])
        .select()
        .single();

      if (memberError) {
        throw new Error(memberError.message);
      }

      // Create initial trading account for the new member
      if (newMember && broker && accountId) {
        const accountName = `Akun ID ${accountId}`;
        const createAccountResult = await tradingAccountService.createTradingAccount(
          newMember.id,
          accountName,
          broker,
          accountId,
          0
        );
        if (!createAccountResult.success) {
          console.error('Failed to create initial trading account:', createAccountResult.error);
        }
      }

      return { success: true, member: newMember };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Login member
  async loginMember(email: string, password: string) {
    try {
      const passwordHash = btoa(password);

      const { data, error } = await supabase
        .from('members')
        .select('*')
        .eq('email', email)
        .eq('password_hash', passwordHash)
        .single();

      if (error || !data) {
        throw new Error('Email atau password salah');
      }

      // Check if account is active
      if (!data.is_active) {
        throw new Error('Akun Anda belum diaktivasi oleh admin. Silakan tunggu konfirmasi dalam 1x24 jam atau hubungi admin.');
      }

      // Check membership expiration
      let memberData = data;
      if (data.membership_expires_at && data.member_type !== 'regular' && data.member_type !== 'admin') {
        const expirationCheck = await this.checkMemberExpiration(data.id);
        if (expirationCheck.success && expirationCheck.isExpired) {
          memberData = expirationCheck.member as Member;
        }
      }

      // Update last login
      await supabase
        .from('members')
        .update({ last_login: new Date().toISOString() })
        .eq('id', memberData.id);

      return {
        success: true,
        member: memberData,
        wasDowngraded: memberData.member_type === 'regular' && data.member_type !== 'regular'
      };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all members (admin only)
  async getAllMembers() {
    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);

      return { success: true, members: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get member by email
  async getMemberByEmail(email: string) {
    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .eq('email', email)
        .single();

      if (error) {
        console.error('Error fetching member by email:', error);
        throw new Error(error.message);
      }

      if (!data) {
        throw new Error('Member not found');
      }

      return { success: true, member: data as Member };
    } catch (error) {
      console.error('getMemberByEmail error:', error);
      return { success: false, error: (error as Error).message };
    }
  },

  // Update member status
  async updateMemberStatus(memberId: string, isActive: boolean) {
    try {
      const { data, error } = await supabase
        .from('members')
        .update({ is_active: isActive })
        .eq('id', memberId)
        .select()
        .single();

      if (error) throw new Error(error.message);

      return { success: true, member: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Delete member
  async deleteMember(memberId: string) {
    try {
      const { error } = await supabase
        .from('members')
        .delete()
        .eq('id', memberId);

      if (error) throw new Error(error.message);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Reject member (delete from database)
  async rejectMember(memberId: string) {
    try {
      const { error } = await supabase
        .from('members')
        .delete()
        .eq('id', memberId);

      if (error) throw new Error(error.message);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Suspend member
  async suspendMember(memberId: string, reason: string) {
    try {
      const { data, error } = await supabase
        .from('members')
        .update({ 
          is_suspended: true,
          suspension_reason: reason,
          suspended_at: new Date().toISOString()
        })
        .eq('id', memberId)
        .select()
        .single();

      if (error) throw new Error(error.message);

      return { success: true, member: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Unsuspend member
  async unsuspendMember(memberId: string) {
    try {
      const { data, error } = await supabase
        .from('members')
        .update({ 
          is_suspended: false,
          suspension_reason: null,
          suspended_at: null
        })
        .eq('id', memberId)
        .select()
        .single();

      if (error) throw new Error(error.message);

      return { success: true, member: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Update member type
  async updateMemberType(memberId: string, memberType: string) {
    try {
      const { data, error } = await supabase
        .from('members')
        .update({ member_type: memberType })
        .eq('id', memberId)
        .select()
        .single();

      if (error) throw new Error(error.message);

      return { success: true, member: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Update member type with expiration
  async updateMemberTypeWithExpiration(
    memberId: string,
    memberType: string,
    durationDays: number | null,
    performedBy: string = 'admin'
  ) {
    try {
      const { data: currentMember, error: fetchError } = await supabase
        .from('members')
        .select('member_type, membership_expires_at')
        .eq('id', memberId)
        .maybeSingle();

      if (fetchError) throw new Error(fetchError.message);
      if (!currentMember) throw new Error('Member not found');

      const now = new Date();
      let expiresAt: string | null = null;
      let activatedAt: string | null = null;

      if (memberType !== 'regular' && memberType !== 'admin' && durationDays !== null && durationDays > 0) {
        activatedAt = now.toISOString();
        const expirationDate = new Date(now);
        expirationDate.setDate(expirationDate.getDate() + durationDays);
        expiresAt = expirationDate.toISOString();
      }

      const { data: updatedData, error: updateError } = await supabase
        .from('members')
        .update({
          member_type: memberType,
          membership_activated_at: activatedAt,
          membership_expires_at: expiresAt,
          membership_duration_days: durationDays
        })
        .eq('id', memberId)
        .select()
        .maybeSingle();

      if (updateError) throw new Error(updateError.message);
      if (!updatedData) throw new Error('Failed to update member');

      const action = currentMember.member_type === memberType ? 'extended' :
                     memberType === 'regular' ? 'downgraded' : 'upgraded';

      await supabase.from('membership_history').insert({
        member_id: memberId,
        action: durationDays === null ? 'lifetime_set' : action,
        from_type: currentMember.member_type,
        to_type: memberType,
        duration_days: durationDays,
        activated_at: activatedAt,
        expires_at: expiresAt,
        performed_by: performedBy,
        notes: durationDays === null ? 'Lifetime membership set' : `Set to expire in ${durationDays} days`
      });

      return { success: true, member: updatedData };
    } catch (error) {
      console.error('Error in updateMemberTypeWithExpiration:', error);
      return { success: false, error: (error as Error).message };
    }
  },

  // Check and expire memberships
  async checkAndExpireMemberships() {
    try {
      const now = new Date().toISOString();

      const { data: expiredMembers, error: fetchError } = await supabase
        .from('members')
        .select('id, email, member_type, membership_expires_at')
        .not('member_type', 'in', '("regular","admin")')
        .lte('membership_expires_at', now)
        .eq('auto_downgrade_enabled', true);

      if (fetchError) throw new Error(fetchError.message);

      if (!expiredMembers || expiredMembers.length === 0) {
        return { success: true, expiredCount: 0 };
      }

      for (const member of expiredMembers) {
        const { error: updateError } = await supabase
          .from('members')
          .update({
            member_type: 'regular',
            membership_activated_at: null,
            membership_expires_at: null,
            membership_duration_days: null
          })
          .eq('id', member.id);

        if (updateError) {
          console.error(`Failed to expire member ${member.email}:`, updateError);
          continue;
        }

        await supabase.from('membership_history').insert({
          member_id: member.id,
          action: 'expired',
          from_type: member.member_type,
          to_type: 'regular',
          duration_days: null,
          activated_at: null,
          expires_at: null,
          performed_by: 'system',
          notes: `Membership expired on ${new Date(member.membership_expires_at!).toLocaleDateString()}`
        });
      }

      return { success: true, expiredCount: expiredMembers.length };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Check single member expiration status
  async checkMemberExpiration(memberId: string) {
    try {
      const { data: member, error } = await supabase
        .from('members')
        .select('id, email, member_type, membership_expires_at, membership_activated_at, membership_duration_days')
        .eq('id', memberId)
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!member) throw new Error('Member not found');

      if (!member.membership_expires_at || member.member_type === 'regular' || member.member_type === 'admin') {
        return {
          success: true,
          isExpired: false,
          isExpiringSoon: false,
          daysRemaining: null,
          member
        };
      }

      const now = new Date();
      const expiresAt = new Date(member.membership_expires_at);
      const isExpired = expiresAt <= now;
      const daysRemaining = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const isExpiringSoon = daysRemaining <= 7 && daysRemaining > 0;

      if (isExpired) {
        const { error: updateError } = await supabase
          .from('members')
          .update({
            member_type: 'regular',
            membership_activated_at: null,
            membership_expires_at: null,
            membership_duration_days: null
          })
          .eq('id', memberId);

        if (updateError) throw new Error(updateError.message);

        await supabase.from('membership_history').insert({
          member_id: memberId,
          action: 'expired',
          from_type: member.member_type,
          to_type: 'regular',
          duration_days: null,
          activated_at: null,
          expires_at: null,
          performed_by: 'system',
          notes: `Membership expired on ${expiresAt.toLocaleDateString()}`
        });

        return {
          success: true,
          isExpired: true,
          wasDowngraded: true,
          previousType: member.member_type,
          daysRemaining: 0,
          member: { ...member, member_type: 'regular' }
        };
      }

      return {
        success: true,
        isExpired: false,
        isExpiringSoon,
        daysRemaining,
        member
      };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get members expiring soon
  async getMembersExpiringSoon(days: number = 7) {
    try {
      const now = new Date();
      const futureDate = new Date(now);
      futureDate.setDate(futureDate.getDate() + days);

      const { data, error } = await supabase
        .from('members')
        .select('*')
        .not('member_type', 'in', '("regular","admin")')
        .gte('membership_expires_at', now.toISOString())
        .lte('membership_expires_at', futureDate.toISOString())
        .order('membership_expires_at', { ascending: true });

      if (error) throw new Error(error.message);

      return { success: true, members: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Extend membership duration
  async extendMembership(memberId: string, additionalDays: number, performedBy: string = 'admin') {
    try {
      const { data: member, error: fetchError } = await supabase
        .from('members')
        .select('member_type, membership_expires_at, membership_duration_days')
        .eq('id', memberId)
        .maybeSingle();

      if (fetchError) throw new Error(fetchError.message);
      if (!member) throw new Error('Member not found');

      if (member.member_type === 'regular' || member.member_type === 'admin') {
        throw new Error('Cannot extend membership for regular or admin members');
      }

      let newExpiresAt: string;
      const now = new Date();

      if (member.membership_expires_at) {
        const currentExpires = new Date(member.membership_expires_at);
        if (currentExpires > now) {
          currentExpires.setDate(currentExpires.getDate() + additionalDays);
          newExpiresAt = currentExpires.toISOString();
        } else {
          const newDate = new Date(now);
          newDate.setDate(newDate.getDate() + additionalDays);
          newExpiresAt = newDate.toISOString();
        }
      } else {
        const newDate = new Date(now);
        newDate.setDate(newDate.getDate() + additionalDays);
        newExpiresAt = newDate.toISOString();
      }

      const newDuration = (member.membership_duration_days || 0) + additionalDays;

      const { data, error } = await supabase
        .from('members')
        .update({
          membership_expires_at: newExpiresAt,
          membership_duration_days: newDuration,
          membership_activated_at: member.membership_expires_at ? member.membership_expires_at : now.toISOString()
        })
        .eq('id', memberId)
        .select()
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!data) throw new Error('Failed to extend membership');

      await supabase.from('membership_history').insert({
        member_id: memberId,
        action: 'extended',
        from_type: member.member_type,
        to_type: member.member_type,
        duration_days: additionalDays,
        activated_at: data.membership_activated_at,
        expires_at: newExpiresAt,
        performed_by: performedBy,
        notes: `Extended membership by ${additionalDays} days`
      });

      return { success: true, member: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get membership history for a member
  async getMembershipHistory(memberId: string) {
    try {
      const { data, error } = await supabase
        .from('membership_history')
        .select('*')
        .eq('member_id', memberId)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);

      return { success: true, history: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }
};

// Trading Account functions
export const tradingAccountService = {
  async getAccountLimits(memberType: Member['member_type']): Promise<number> {
    switch (memberType) {
      case 'regular':
        return 2;
      case 'pro':
        return 5;
      case 'advance':
        return 10;
      case 'priority':
        return 999999; // Unlimited (very high number)
      case 'admin':
        return 999999; // Unlimited (very high number)
      default:
        return 1;
    }
  },

  async createTradingAccount(memberId: string, accountName: string, broker: string, accountIdentifier: string, initialBalance: number) {
    try {
      // Get member type to check limits
      const { data: memberData, error: memberError } = await supabase
        .from('members')
        .select('member_type')
        .eq('id', memberId)
        .maybeSingle();

      if (memberError) throw new Error(memberError.message);
      if (!memberData) throw new Error('Member not found');

      const accountLimit = await this.getAccountLimits(memberData.member_type);

      // Check current number of accounts
      const { data: existingAccounts, error: countError } = await supabase
        .from('trading_accounts')
        .select('id')
        .eq('member_id', memberId);

      if (countError) {
        throw new Error(countError.message);
      }

      if (existingAccounts && existingAccounts.length >= accountLimit) {
        const memberTypeText = memberData.member_type === 'regular' ? 'Regular' : 
                              memberData.member_type === 'pro' ? 'Pro' :
                              memberData.member_type === 'advance' ? 'Advance' :
                              memberData.member_type === 'priority' ? 'Priority' : 'Admin';
        throw new Error(`Anda telah mencapai batas maksimum ${accountLimit} akun trading untuk member ${memberTypeText}.`);
      }

      const { data, error } = await supabase
        .from('trading_accounts')
        .insert([
          {
            member_id: memberId,
            account_name: accountName,
            broker: broker,
            account_identifier: accountIdentifier,
            initial_balance: initialBalance
          }
        ])
        .select()
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!data) throw new Error('Failed to create trading account');

      return { success: true, account: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getTradingAccountsByMemberId(memberId: string) {
    try {
      const { data, error } = await supabase
        .from('trading_accounts')
        .select('*')
        .eq('member_id', memberId)
        .order('created_at', { ascending: true });

      if (error) throw new Error(error.message);

      return { success: true, accounts: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateTradingAccount(accountId: string, updates: Partial<Omit<TradingAccount, 'id' | 'member_id' | 'created_at' | 'updated_at'>>) {
    try {
      const { data, error } = await supabase
        .from('trading_accounts')
        .update(updates)
        .eq('id', accountId)
        .select()
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!data) throw new Error('Failed to update trading account');

      return { success: true, account: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteTradingAccount(accountId: string) {
    try {
      const { error } = await supabase
        .from('trading_accounts')
        .delete()
        .eq('id', accountId);

      if (error) throw new Error(error.message);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }
};

// Journal Trading functions
export const journalService = {
  // Create new journal entry
  async createEntry(tradingAccountId: string, entryData: Omit<JournalEntry, 'id' | 'trading_account_id' | 'created_at' | 'updated_at'>) {
    try {
      // Get trading account to get initial balance
      const { data: account, error: accountError } = await supabase
        .from('trading_accounts')
        .select('initial_balance')
        .eq('id', tradingAccountId)
        .single();

      if (accountError) throw new Error(accountError.message);

      // Get all existing entries for this account to calculate running balance
      const { data: existingEntries, error: entriesError } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('trading_account_id', tradingAccountId);

      if (entriesError) throw new Error(entriesError.message);

      // Sort existing entries by date and time
      const sortedExisting = (existingEntries || []).sort((a, b) => {
        const dateTimeA = `${a.date} ${a.time || '00:00'}`;
        const dateTimeB = `${b.date} ${b.time || '00:00'}`;
        return dateTimeA.localeCompare(dateTimeB);
      });

      // Calculate what the current balance should be after this new entry
      let runningBalance = account.initial_balance;

      // Add all existing entries
      sortedExisting.forEach(entry => {
        runningBalance += entry.pnl_dollar;
      });

      // Add new entry PnL
      runningBalance += entryData.pnl_dollar;

      const { data, error } = await supabase
        .from('journal_entries')
        .insert([
          {
            trading_account_id: tradingAccountId,
            ...entryData,
            current_balance: runningBalance
          }
        ])
        .select()
        .single();

      if (error) throw new Error(error.message);

      // Recalculate all balances for this account to ensure consistency
      await this.recalculateAccountBalances(tradingAccountId);

      return { success: true, entry: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all entries for a user
  async getAccountEntries(tradingAccountId: string) {
    try {
      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('trading_account_id', tradingAccountId)
        .order('date', { ascending: false })
        .order('time', { ascending: false });

      if (error) throw new Error(error.message);

      // Sort entries by date + time (most recent first)
      const sortedData = (data || []).sort((a, b) => {
        const dateTimeA = `${a.date} ${a.time || '00:00'}`;
        const dateTimeB = `${b.date} ${b.time || '00:00'}`;
        return dateTimeB.localeCompare(dateTimeA);
      });

      return { success: true, entries: sortedData };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Update journal entry
  async updateEntry(entryId: string, entryData: Partial<Omit<JournalEntry, 'id' | 'trading_account_id' | 'created_at' | 'updated_at'>>) {
    try {
      // Get the entry to find its trading account
      const { data: entry, error: entryError } = await supabase
        .from('journal_entries')
        .select('trading_account_id')
        .eq('id', entryId)
        .single();

      if (entryError) throw new Error(entryError.message);

      const { data, error } = await supabase
        .from('journal_entries')
        .update(entryData)
        .eq('id', entryId)
        .select()
        .single();

      if (error) throw new Error(error.message);

      // Recalculate all balances for this account after update
      await this.recalculateAccountBalances(entry.trading_account_id);

      return { success: true, entry: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Delete journal entry
  async deleteEntry(entryId: string) {
    try {
      // Get the entry to find its trading account before deletion
      const { data: entry, error: entryError } = await supabase
        .from('journal_entries')
        .select('trading_account_id')
        .eq('id', entryId)
        .single();

      if (entryError) throw new Error(entryError.message);

      const { error } = await supabase
        .from('journal_entries')
        .delete()
        .eq('id', entryId);

      if (error) throw new Error(error.message);

      // Recalculate all balances for this account after deletion
      await this.recalculateAccountBalances(entry.trading_account_id);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all entries (admin only)
  async getAllEntries() {
    try {
      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);

      return { success: true, entries: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Recalculate all balances for an account to ensure consistency
  async recalculateAccountBalances(tradingAccountId: string) {
    try {
      // Get trading account initial balance
      const { data: account, error: accountError } = await supabase
        .from('trading_accounts')
        .select('initial_balance')
        .eq('id', tradingAccountId)
        .single();

      if (accountError) throw new Error(accountError.message);

      // Get all entries for this account
      const { data: entries, error: entriesError } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('trading_account_id', tradingAccountId);

      if (entriesError) throw new Error(entriesError.message);

      if (!entries || entries.length === 0) return { success: true };

      // Sort entries by date and time (oldest first)
      const sortedEntries = entries.sort((a, b) => {
        const dateTimeA = `${a.date} ${a.time || '00:00'}`;
        const dateTimeB = `${b.date} ${b.time || '00:00'}`;
        return dateTimeA.localeCompare(dateTimeB);
      });

      // Calculate running balance for each entry
      let runningBalance = account.initial_balance;
      const updates = [];

      for (const entry of sortedEntries) {
        runningBalance += entry.pnl_dollar;

        // Only update if balance is different
        if (entry.current_balance !== runningBalance) {
          updates.push({
            id: entry.id,
            current_balance: runningBalance
          });
        }
      }

      // Batch update all entries with correct balances
      if (updates.length > 0) {
        for (const update of updates) {
          await supabase
            .from('journal_entries')
            .update({ current_balance: update.current_balance })
            .eq('id', update.id);
        }
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }
}

// Trade Evaluation functions
export const evaluationService = {
  // Create new trade evaluation
  async createEvaluation(tradeId: string, evaluationData: Omit<TradeEvaluation, 'id' | 'trade_id' | 'created_at' | 'updated_at'>) {
    try {
      const { data, error } = await supabase
        .from('trade_evaluations')
        .insert([
          {
            trade_id: tradeId,
            ...evaluationData
          }
        ])
        .select()
        .single();

      if (error) throw new Error(error.message);

      return { success: true, evaluation: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get evaluation by trade ID
  async getEvaluationByTradeId(tradeId: string) {
    try {
      const { data, error } = await supabase
        .from('trade_evaluations')
        .select('*')
        .eq('trade_id', tradeId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw new Error(error.message);
      }

      return { success: true, evaluation: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Update trade evaluation
  async updateEvaluation(evaluationId: string, evaluationData: Partial<Omit<TradeEvaluation, 'id' | 'trade_id' | 'created_at' | 'updated_at'>>) {
    try {
      const { data, error } = await supabase
        .from('trade_evaluations')
        .update(evaluationData)
        .eq('id', evaluationId)
        .select()
        .single();

      if (error) throw new Error(error.message);

      return { success: true, evaluation: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Delete trade evaluation
  async deleteEvaluation(evaluationId: string) {
    try {
      const { error } = await supabase
        .from('trade_evaluations')
        .delete()
        .eq('id', evaluationId);

      if (error) throw new Error(error.message);

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }
};
// Trade Evaluation interface
export interface TradeEvaluation {
  id: string;
  trade_id: string;
  emotional_state: string;
  market_condition: string;
  entry_timing: string;
  risk_management: string;
  strategy_adherence: string;
  lesson_learned: string;
  improvement_plan: string;
  overall_rating: number;
  created_at: string;
  updated_at: string;
}

// Member Feedback interface
export interface MemberFeedback {
  id: string;
  member_id: string;
  member_name: string;
  member_email: string;
  message: string;
  status: 'unread' | 'read';
  created_at: string;
  updated_at: string;
}

// Membership Package interface
export interface MembershipPackage {
  id: string;
  package_name: 'pro' | 'advance' | 'priority';
  display_name: string;
  base_price: number;
  discount_percentage: number;
  discount_amount: number;
  final_price: number;
  description: string;
  benefits: string[];
  is_active: boolean;
  total_slots: number;
  remaining_slots: number;
  max_discount_slots: number;
  current_discount_slots: number;
  created_at: string;
  updated_at: string;
}

// Resource interfaces
export interface WeeklyOutlook {
  id: string;
  title: string;
  content: string;
  cover_url?: string;
  file_url?: string;
  created_at: string;
  updated_at: string;
  lock_from_page?: number;
}

export interface DailyOutlook {
  id: string;
  title: string;
  content: string;
  date: string;
  cover_url?: string;
  file_url?: string;
  created_at: string;
  updated_at: string;
  lock_from_page?: number;
}

export interface MarketResearch {
  id: string;
  title: string;
  content: string;
  cover_url?: string;
  file_url?: string;
  created_at: string;
  updated_at: string;
  lock_from_page?: number;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  video_url: string;
  file_url?: string;
  created_at: string;
  updated_at: string;
  lock_from_page?: number;
}

// Chart Pattern Module interface
export interface ChartPatternModule {
  id: string;
  title: string;
  description: string;
  content: string;
  cover_url?: string;
  file_url?: string;
  lock_from_page?: number;
  created_at: string;
  updated_at: string;
}

// SMC Module interface
export interface SmcModule {
  id: string;
  title: string;
  description: string;
  content: string;
  cover_url?: string;
  file_url?: string;
  lock_from_page?: number;
  created_at: string;
  updated_at: string;
}

// New Resource Module interfaces
export interface FajarModule {
  id: string;
  title: string;
  description: string;
  content: string;
  cover_url?: string;
  file_url?: string;
  lock_from_page?: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface MrboobangModule {
  id: string;
  title: string;
  description: string;
  content: string;
  cover_url?: string;
  file_url?: string;
  lock_from_page?: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface MoneyRiskModule {
  id: string;
  title: string;
  description: string;
  content: string;
  cover_url?: string;
  file_url?: string;
  lock_from_page?: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessModule {
  id: string;
  title: string;
  description: string;
  content: string;
  cover_url?: string;
  file_url?: string;
  lock_from_page?: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

// Resource services
export const resourceService = {
  // Weekly Outlook
  async getWeeklyOutlooks() {
    try {
      const { data, error } = await supabase
        .from('weekly_outlook')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all weekly outlooks (admin only - includes hidden)
  async getAllWeeklyOutlooks() {
    try {
      const { data, error } = await supabase
        .from('weekly_outlook')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createWeeklyOutlook(title: string, content: string, coverUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('weekly_outlook')
        .insert([{ title, content, cover_url: coverUrl, file_url: null, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateWeeklyOutlook(id: string, title: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('weekly_outlook')
        .update({ title, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleWeeklyOutlookVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('weekly_outlook')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteWeeklyOutlook(id: string) {
    try {
      const { error } = await supabase
        .from('weekly_outlook')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Daily Outlook
  async getDailyOutlooks() {
    try {
      const { data, error } = await supabase
        .from('daily_outlook')
        .select('*')
        .eq('is_published', true)
        .order('date', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all daily outlooks (admin only - includes hidden)
  async getAllDailyOutlooks() {
    try {
      const { data, error } = await supabase
        .from('daily_outlook')
        .select('*')
        .order('date', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createDailyOutlook(title: string, content: string, date: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('daily_outlook')
        .insert([{ title, content, date, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateDailyOutlook(id: string, title: string, content: string, date: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('daily_outlook')
        .update({ title, content, date, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleDailyOutlookVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('daily_outlook')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteDailyOutlook(id: string) {
    try {
      const { error } = await supabase
        .from('daily_outlook')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Market Research
  async getMarketResearch() {
    try {
      const { data, error } = await supabase
        .from('market_research')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all market research (admin only - includes hidden)
  async getAllMarketResearch() {
    try {
      const { data, error } = await supabase
        .from('market_research')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createMarketResearch(title: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('market_research')
        .insert([{ title, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateMarketResearch(id: string, title: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('market_research')
        .update({ title, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleMarketResearchVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('market_research')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteMarketResearch(id: string) {
    try {
      const { error } = await supabase
        .from('market_research')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Modules
  async getModules() {
    try {
      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all modules (admin only - includes hidden)
  async getAllModules() {
    try {
      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createModule(title: string, description: string, videoUrl: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('modules')
        .insert([{ title, description, video_url: videoUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateModule(id: string, title: string, description: string, videoUrl: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('modules')
        .update({ title, description, video_url: videoUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleModuleVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('modules')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteModule(id: string) {
    try {
      const { error } = await supabase
        .from('modules')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Chart Pattern Modules
  async getChartPatternModules() {
    try {
      const { data, error } = await supabase
        .from('chart_pattern_modules')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all chart pattern modules (admin only - includes hidden)
  async getAllChartPatternModules() {
    try {
      const { data, error } = await supabase
        .from('chart_pattern_modules')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createChartPatternModule(title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('chart_pattern_modules')
        .insert([{ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateChartPatternModule(id: string, title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('chart_pattern_modules')
        .update({ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleChartPatternModuleVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('chart_pattern_modules')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteChartPatternModule(id: string) {
    try {
      const { error } = await supabase
        .from('chart_pattern_modules')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // SMC Modules
  async getSmcModules() {
    try {
      const { data, error } = await supabase
        .from('smc_modules')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all SMC modules (admin only - includes hidden)
  async getAllSmcModules() {
    try {
      const { data, error } = await supabase
        .from('smc_modules')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createSmcModule(title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('smc_modules')
        .insert([{ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateSmcModule(id: string, title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('smc_modules')
        .update({ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleSmcModuleVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('smc_modules')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteSmcModule(id: string) {
    try {
      const { error } = await supabase
        .from('smc_modules')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Fajar Modules
  async getFajarModules() {
    try {
      const { data, error } = await supabase
        .from('fajar_modules')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getAllFajarModules() {
    try {
      const { data, error } = await supabase
        .from('fajar_modules')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createFajarModule(title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('fajar_modules')
        .insert([{ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateFajarModule(id: string, title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('fajar_modules')
        .update({ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleFajarModuleVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('fajar_modules')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteFajarModule(id: string) {
    try {
      const { error } = await supabase
        .from('fajar_modules')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Mrboogang Modules
  async getMrboobangModules() {
    try {
      const { data, error } = await supabase
        .from('mrboogang_modules')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getAllMrboobangModules() {
    try {
      const { data, error } = await supabase
        .from('mrboogang_modules')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createMrboobangModule(title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('mrboogang_modules')
        .insert([{ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateMrboobangModule(id: string, title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('mrboogang_modules')
        .update({ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleMrboobangModuleVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('mrboogang_modules')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteMrboobangModule(id: string) {
    try {
      const { error } = await supabase
        .from('mrboogang_modules')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Money & Risk Management Modules
  async getMoneyRiskModules() {
    try {
      const { data, error } = await supabase
        .from('money_risk_modules')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getAllMoneyRiskModules() {
    try {
      const { data, error } = await supabase
        .from('money_risk_modules')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createMoneyRiskModule(title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('money_risk_modules')
        .insert([{ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateMoneyRiskModule(id: string, title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('money_risk_modules')
        .update({ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleMoneyRiskModuleVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('money_risk_modules')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteMoneyRiskModule(id: string) {
    try {
      const { error } = await supabase
        .from('money_risk_modules')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Business Management Modules
  async getBusinessModules() {
    try {
      const { data, error } = await supabase
        .from('business_modules')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getAllBusinessModules() {
    try {
      const { data, error } = await supabase
        .from('business_modules')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, data: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async createBusinessModule(title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('business_modules')
        .insert([{ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0, is_published: true }])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateBusinessModule(id: string, title: string, description: string, content: string, coverUrl?: string, fileUrl?: string, lockFromPage?: number) {
    try {
      const { data, error } = await supabase
        .from('business_modules')
        .update({ title, description, content, cover_url: coverUrl, file_url: fileUrl, lock_from_page: lockFromPage || 0 })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async toggleBusinessModuleVisibility(id: string, isPublished: boolean) {
    try {
      const { data, error } = await supabase
        .from('business_modules')
        .update({ is_published: isPublished })
        .eq('id', id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async deleteBusinessModule(id: string) {
    try {
      const { error } = await supabase
        .from('business_modules')
        .delete()
        .eq('id', id);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }
};

// Feedback service
export const feedbackService = {
  // Create new feedback
  async createFeedback(memberId: string, memberName: string, memberEmail: string, message: string) {
    try {
      const { data, error } = await supabase
        .from('member_feedback')
        .insert([
          {
            member_id: memberId,
            member_name: memberName,
            member_email: memberEmail,
            message: message,
            status: 'unread'
          }
        ])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, feedback: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all feedback (admin only)
  async getAllFeedback() {
    try {
      const { data, error } = await supabase
        .from('member_feedback')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);
      return { success: true, feedback: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Update feedback status
  async updateFeedbackStatus(feedbackId: string, status: 'unread' | 'read') {
    try {
      const { data, error } = await supabase
        .from('member_feedback')
        .update({ status })
        .eq('id', feedbackId)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, feedback: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Delete feedback
  async deleteFeedback(feedbackId: string) {
    try {
      const { error } = await supabase
        .from('member_feedback')
        .delete()
        .eq('id', feedbackId);

      if (error) throw new Error(error.message);
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }
};

// Membership service
export const membershipService = {
  // Get all active packages
  async getActivePackages() {
    try {
      const { data, error } = await supabase
        .from('membership_packages')
        .select('*')
        .eq('is_active', true)
        .order('package_name', { ascending: true });

      if (error) throw new Error(error.message);
      return { success: true, packages: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Get all packages (admin only)
  async getAllPackages() {
    try {
      const { data, error } = await supabase
        .from('membership_packages')
        .select('*')
        .order('package_name', { ascending: true });

      if (error) throw new Error(error.message);
      return { success: true, packages: data || [] };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Update package
  async updatePackage(packageId: string, updates: Partial<Omit<MembershipPackage, 'id' | 'created_at' | 'updated_at'>>) {
    try {
      // Calculate final price based on discount
      let finalPrice = updates.base_price || 0;
      
      if (updates.discount_percentage && updates.discount_percentage > 0) {
        // Use percentage discount
        finalPrice = finalPrice - (finalPrice * (updates.discount_percentage / 100));
      } else if (updates.discount_amount && updates.discount_amount > 0) {
        // Use nominal discount
        finalPrice = Math.max(0, finalPrice - updates.discount_amount);
      }
      
      // Ensure final price is not negative
      finalPrice = Math.max(0, finalPrice);
      
      // Add calculated final price to updates
      const updatesWithFinalPrice = {
        ...updates,
        final_price: finalPrice
      };

      const { data, error } = await supabase
        .from('membership_packages')
        .update(updatesWithFinalPrice)
        .eq('id', packageId)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return { success: true, package: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  // Format currency to Rupiah
  formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
};