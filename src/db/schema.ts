import {relations} from 'drizzle-orm';
import {integer, pgTable, real, serial, text, timestamp, uniqueIndex} from 'drizzle-orm/pg-core';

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
  houseHandle: text('house_handle').default('').notNull(),
  bio: text('bio').default('Exploring Sheru City!').notNull(),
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

export const usersRelations = relations(users, ({many}) => ({
  sentFriendRequests: many(friendships, {relationName: 'requester'}),
  receivedFriendRequests: many(friendships, {relationName: 'addressee'}),
  missionClaims: many(missionClaims),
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
