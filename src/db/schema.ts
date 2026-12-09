import {relations} from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// ============================================================================
// EXISTING TABLES (100% PRESERVED — NO BREAKING CHANGES)
// ============================================================================

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull(),
  handle: text('handle').notNull(),
  photoUrl: text('photo_url').default('').notNull(),
  avatarShirt: text('avatar_shirt').default('#f59e0b').notNull(),
  avatarPants: text('avatar_pants').default('#1e293b').notNull(),
  avatarSkin: text('avatar_skin').default('#d69a6c').notNull(),
  avatarHair: text('avatar_hair').default('#1a1412').notNull(),
  avatarModelId: text('avatar_model_id').default('human_001').notNull(),
  houseHandle: text('house_handle').default('').notNull(),
  bio: text('bio').default('Exploring Sheru Village!').notNull(),
  coins: integer('coins').default(250).notNull(),
  xp: integer('xp').default(0).notNull(),
  lastSeenAt: timestamp('last_seen_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const friendships = pgTable(
  'friendships',
  {
    id: serial('id').primaryKey(),
    requesterUid: text('requester_uid')
      .references(() => users.uid, {onDelete: 'cascade'})
      .notNull(),
    addresseeUid: text('addressee_uid')
      .references(() => users.uid, {onDelete: 'cascade'})
      .notNull(),
    status: text('status').default('pending').notNull(), // pending | accepted
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('friendships_pair_idx').on(table.requesterUid, table.addresseeUid)],
);

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  channel: text('channel').default('global').notNull(), // global | nearby | dm:<uidA>:<uidB>
  senderUid: text('sender_uid').notNull(),
  senderName: text('sender_name').notNull(),
  senderPhoto: text('sender_photo').default('').notNull(),
  body: text('body').notNull(),
  posX: real('pos_x').default(0).notNull(),
  posZ: real('pos_z').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const missionClaims = pgTable(
  'mission_claims',
  {
    id: serial('id').primaryKey(),
    uid: text('uid')
      .references(() => users.uid, {onDelete: 'cascade'})
      .notNull(),
    missionId: text('mission_id').notNull(),
    dayKey: text('day_key').notNull(), // YYYY-MM-DD
    rewardCoins: integer('reward_coins').default(100).notNull(),
    claimedAt: timestamp('claimed_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('mission_claims_unique_idx').on(table.uid, table.missionId, table.dayKey)],
);

// ============================================================================
// SHERU VILLAGE EXPANSION TABLES (ADDITIVE & PERMANENT)
// ============================================================================

/**
 * Permanent personal house registry & interior customization state.
 * Keyed by immutable houseHandle (follower handle) and permanent houseId.
 */
export const houseConfigs = pgTable('house_configs', {
  id: serial('id').primaryKey(),
  houseId: text('house_id').notNull().unique(),
  houseHandle: text('house_handle').notNull().unique(),
  ownerUid: text('owner_uid').default('').notNull(),
  houseType: text('house_type').default('modern_villa').notNull(),
  welcomeMessage: text('welcome_message').default('Welcome to my house in Sheru Village!').notNull(),
  entryPolicy: text('entry_policy').default('public').notNull(), // public | friends | knock
  wallColor: text('wall_color').default('#f5efe2').notNull(),
  floorStyle: text('floor_style').default('warm_oak').notNull(), // warm_oak | marble_ivory | slate_modern | royal_gold
  accentTheme: text('accent_theme').default('#f59e0b').notNull(),
  furnitureJson: text('furniture_json').default('[]').notNull(),
  visitCount: integer('visit_count').default(0).notNull(),
  ratingSum: integer('rating_sum').default(0).notNull(),
  ratingCount: integer('rating_count').default(0).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * House visitor log & history.
 */
export const houseVisits = pgTable('house_visits', {
  id: serial('id').primaryKey(),
  houseHandle: text('house_handle').notNull(),
  visitorUid: text('visitor_uid').notNull(),
  visitorName: text('visitor_name').notNull(),
  visitedAt: timestamp('visited_at').defaultNow().notNull(),
});

/**
 * House guestbook notes & 1-5 star ratings.
 */
export const houseGuestbook = pgTable('house_guestbook', {
  id: serial('id').primaryKey(),
  houseHandle: text('house_handle').notNull(),
  authorUid: text('author_uid').notNull(),
  authorName: text('author_name').notNull(),
  message: text('message').notNull(),
  rating: integer('rating').default(5).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Knock-Knock entry requests for private houses.
 */
export const houseKnockRequests = pgTable('house_knock_requests', {
  id: serial('id').primaryKey(),
  houseHandle: text('house_handle').notNull(),
  visitorUid: text('visitor_uid').notNull(),
  visitorName: text('visitor_name').notNull(),
  note: text('note').default('Knock knock! Can I visit your house?').notNull(),
  status: text('status').default('pending').notNull(), // pending | accepted | rejected
  createdAt: timestamp('created_at').defaultNow().notNull(),
  respondedAt: timestamp('responded_at'),
});

/**
 * Server-authoritative immutable virtual coin transaction ledger.
 */
export const walletTransactions = pgTable('wallet_transactions', {
  id: serial('id').primaryKey(),
  uid: text('uid')
    .references(() => users.uid, {onDelete: 'cascade'})
    .notNull(),
  amount: integer('amount').notNull(),
  balanceAfter: integer('balance_after').notNull(),
  txType: text('tx_type').notNull(), // daily_reward | mission | job | referral | competition | admin_bonus
  description: text('description').notNull(),
  refKey: text('ref_key').default('').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Daily login rewards & consecutive streak tracking.
 */
export const dailyRewards = pgTable(
  'daily_rewards',
  {
    id: serial('id').primaryKey(),
    uid: text('uid')
      .references(() => users.uid, {onDelete: 'cascade'})
      .notNull(),
    dayKey: text('day_key').notNull(), // YYYY-MM-DD
    streakDay: integer('streak_day').default(1).notNull(), // 1..7 cycle
    rewardCoins: integer('reward_coins').default(100).notNull(),
    claimedAt: timestamp('claimed_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('daily_rewards_uid_day_idx').on(table.uid, table.dayKey)],
);

/**
 * Server-validated village job completions.
 */
export const jobCompletions = pgTable('job_completions', {
  id: serial('id').primaryKey(),
  uid: text('uid')
    .references(() => users.uid, {onDelete: 'cascade'})
    .notNull(),
  jobId: text('job_id').notNull(),
  rewardCoins: integer('reward_coins').notNull(),
  rewardXp: integer('reward_xp').notNull(),
  completedAt: timestamp('completed_at').defaultNow().notNull(),
});

/**
 * Weekly House of the Week competition entries (with real 3D screenshot snapshot).
 */
export const houseCompetitionEntries = pgTable(
  'house_competition_entries',
  {
    id: serial('id').primaryKey(),
    weekKey: text('week_key').notNull(), // YYYY-Www
    houseHandle: text('house_handle').notNull(),
    ownerUid: text('owner_uid').notNull(),
    ownerName: text('owner_name').notNull(),
    category: text('category').default('best_design').notNull(), // best_design | cozy_interior | royal_vibes | beach_luxury
    caption: text('caption').default('').notNull(),
    screenshotUrl: text('screenshot_url').default('').notNull(),
    votesCount: integer('votes_count').default(0).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('house_comp_week_handle_idx').on(table.weekKey, table.houseHandle)],
);

/**
 * Anti-fraud 1-vote-per-player-per-entry table for House of the Week.
 */
export const houseCompetitionVotes = pgTable(
  'house_competition_votes',
  {
    id: serial('id').primaryKey(),
    entryId: integer('entry_id')
      .references(() => houseCompetitionEntries.id, {onDelete: 'cascade'})
      .notNull(),
    weekKey: text('week_key').notNull(),
    voterUid: text('voter_uid').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('house_comp_vote_unique_idx').on(table.entryId, table.voterUid)],
);

/**
 * Fraud-protected referral tracking & verification.
 */
export const referrals = pgTable(
  'referrals',
  {
    id: serial('id').primaryKey(),
    referrerUid: text('referrer_uid')
      .references(() => users.uid, {onDelete: 'cascade'})
      .notNull(),
    referrerCode: text('referrer_code').notNull(),
    referredUid: text('referred_uid')
      .references(() => users.uid, {onDelete: 'cascade'})
      .notNull(),
    referredHandle: text('referred_handle').notNull(),
    rewardCoins: integer('reward_coins').default(250).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('referrals_referred_unique_idx').on(table.referredUid)],
);

/**
 * Admin customized messages to followers about their house (targeted or village-wide).
 */
export const adminHouseMessages = pgTable('admin_house_messages', {
  id: serial('id').primaryKey(),
  targetHandle: text('target_handle').notNull(), // lowercase follower handle or "__ALL__"
  title: text('title').notNull(),
  message: text('message').notNull(),
  houseNote: text('house_note').default('').notNull(), // Shown on house welcome plaque
  badgeType: text('badge_type').default('welcome').notNull(), // welcome | vip | featured | upgrade | event
  ctaLabel: text('cta_label').default('Visit My House').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  createdBy: text('created_by').default('Sheru Admin').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * Sheru City Racing League verified race finishes, personal bests, XP & league progression.
 */
export const raceResults = pgTable(
  'race_results',
  {
    id: serial('id').primaryKey(),
    raceSessionId: text('race_session_id').notNull(),
    uid: text('uid').notNull(),
    displayName: text('display_name').notNull(),
    trackId: text('track_id').notNull(), // 'motorsport_circuit' | 'downtown_circuit' | 'nh44_sprint' | 'drag_strip'
    vehicleType: text('vehicle_type').notNull(), // 'car' | 'bike'
    placement: integer('placement').notNull(), // 1..4
    totalRacers: integer('total_racers').default(4).notNull(),
    lapsCompleted: integer('laps_completed').default(1).notNull(),
    elapsedMs: integer('elapsed_ms').notNull(),
    bestLapMs: integer('best_lap_ms').notNull(),
    xpEarned: integer('xp_earned').default(0).notNull(),
    coinsEarned: integer('coins_earned').default(0).notNull(),
    isMultiplayer: boolean('is_multiplayer').default(false).notNull(),
    difficulty: text('difficulty').default('pro').notNull(), // 'beginner' | 'pro' | 'expert' | 'multiplayer'
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('race_results_session_uid_idx').on(table.raceSessionId, table.uid)],
);

// ============================================================================
// RELATIONS
// ============================================================================

export const usersRelations = relations(users, ({many}) => ({
  sentFriendRequests: many(friendships, {relationName: 'requester'}),
  receivedFriendRequests: many(friendships, {relationName: 'addressee'}),
  missionClaims: many(missionClaims),
  walletTransactions: many(walletTransactions),
  dailyRewards: many(dailyRewards),
  jobCompletions: many(jobCompletions),
}));

export const friendshipsRelations = relations(friendships, ({one}) => ({
  requester: one(users, {
    fields: [friendships.requesterUid],
    references: [users.uid],
    relationName: 'requester',
  }),
  addressee: one(users, {
    fields: [friendships.addresseeUid],
    references: [users.uid],
    relationName: 'addressee',
  }),
}));

export const missionClaimsRelations = relations(missionClaims, ({one}) => ({
  user: one(users, {
    fields: [missionClaims.uid],
    references: [users.uid],
  }),
}));
