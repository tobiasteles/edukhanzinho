import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const userProgress = pgTable("user_progress", {
  userId: text("user_id").primaryKey(),
  userName: text("user_name").notNull().default("User"),
  userImageSrc: text("user_image_src").notNull().default("/user.png"),
  activeCourseId: integer("active_course_id").references(() => courses.id, {
    onDelete: "cascade",
  }),
  hearts: integer("hearts").notNull().default(5),
  points: integer("points").notNull().default(0),
});

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  activeCourse: one(courses, {
    fields: [userProgress.activeCourseId],
    references: [courses.id],
  }),
}));

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  imageSrc: text("image_src").notNull(),
});

export const coursesRelations = relations(courses, ({ many }) => ({
  userProgress: many(userProgress),
  units: many(units),
}));

export const units = pgTable("units", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  courseId: integer("course_id")
    .references(() => courses.id, { onDelete: "cascade" })
    .notNull(),
  order: integer("order").notNull(),
});

export const unitsRelations = relations(units, ({ many, one }) => ({
  course: one(courses, {
    fields: [units.courseId],
    references: [courses.id],
  }),
  lessons: many(lessons),
}));

export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  unitId: integer("unit_id")
    .references(() => units.id, { onDelete: "cascade" })
    .notNull(),
  order: integer("order").notNull(),
});

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  units: one(units, {
    fields: [lessons.unitId],
    references: [units.id],
  }),
  challenges: many(challenges),
}));

export const challengesEnum = pgEnum("type", ["SELECT", "ASSIST", "BUILD", "HANGMAN"]);

export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id")
    .references(() => lessons.id, { onDelete: "cascade" })
    .notNull(),
  type: challengesEnum("type").notNull(),
  question: text("question").notNull(),
  order: integer("order").notNull(),
});

export const challengesRelations = relations(challenges, ({ one, many }) => ({
  lessons: one(lessons, {
    fields: [challenges.lessonId],
    references: [lessons.id],
  }),
  challengeOptions: many(challengeOptions),
  challengeProgress: many(challengeProgress),
}));

export const challengeOptions = pgTable("challenge_options", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id")
    .references(() => challenges.id, { onDelete: "cascade" })
    .notNull(),
  text: text("text").notNull(),
  correct: boolean("correct").notNull(),
  imageSrc: text("image_src"),
  audioSrc: text("audio_src"),
});

export const challengeOptionsRelations = relations(
  challengeOptions,
  ({ one }) => ({
    challenge: one(challenges, {
      fields: [challengeOptions.challengeId],
      references: [challenges.id],
    }),
  })
);

export const challengeProgress = pgTable("challenge_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), 
  challengeId: integer("challenge_id")
    .references(() => challenges.id, { onDelete: "cascade" })
    .notNull(),
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completed_at").defaultNow(),
});

export const challengeProgressRelations = relations(
  challengeProgress,
  ({ one }) => ({
    challenge: one(challenges, {
      fields: [challengeProgress.challengeId],
      references: [challenges.id],
    }),
  })
);



export const userSubscription = pgTable("user_subscription", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  stripeCustomerId: text("stripe_customer_id").notNull().unique(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull().unique(),
  stripePriceId: text("stripe_price_id").notNull(),
  stripeCurrentPeriodEnd: timestamp("stripe_current_period_end").notNull(),
});


// Álbum de figurinhas: uma linha por criança e figura; times = quantas atividades dessa palavra foram concluídas (3 = dominada)
export const userStickers = pgTable(
  "user_stickers",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    stickerKey: text("sticker_key").notNull(),
    times: integer("times").notNull().default(0),
    firstAt: timestamp("first_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("user_stickers_user_key").on(t.userId, t.stickerKey)]
);

// Personagem: bichinho escolhido e peças vestidas (a liberação das peças é calculada pelas atividades concluídas)
export const userAvatar = pgTable("user_avatar", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  animal: text("animal").notNull().default("gato"),
  hat: text("hat"),
  face: text("face"),
  neck: text("neck"),
  back: text("back"),
});

// Itens de apoio: estoque atual e quantos já foram ganhos por marcos (para não ganhar duas vezes pelo mesmo marco)
export const userSupplies = pgTable("user_supplies", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  penas: integer("penas").notNull().default(2),
  cordas: integer("cordas").notNull().default(1),
  penasGanhas: integer("penas_ganhas").notNull().default(0),
  cordasGanhas: integer("cordas_ganhas").notNull().default(0),
});

// ---- Escola (Fase 5) ----
// Professores liberados pelo responsável (script: npm run professor -- adicionar email)
export const teachers = pgTable("teachers", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  nome: text("nome").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  teacherUserId: text("teacher_user_id").notNull(),
  nome: text("nome").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// nomeInterno: só o professor vê (primeiro nome). apelido + animal: o que as crianças veem.
// studentUserId: conta do aluno no Clerk. codigoHash/codigoCifrado: código de acesso (veja lib/codigo.ts).
export const classStudents = pgTable("class_students", {
  id: serial("id").primaryKey(),
  classId: integer("class_id")
    .references(() => classes.id, { onDelete: "cascade" })
    .notNull(),
  nomeInterno: text("nome_interno").notNull(),
  apelido: text("apelido").notNull(),
  animal: text("animal").notNull(),
  studentUserId: text("student_user_id").unique(),
  codigoHash: text("codigo_hash").unique(),
  codigoCifrado: text("codigo_cifrado"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tentativas erradas de entrar com código (limite por IP, guardado só como hash)
export const loginFalhas = pgTable("login_falhas", {
  id: serial("id").primaryKey(),
  ipHash: text("ip_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Sessões dos alunos (login por código, sem Clerk). Só o hash do token fica aqui; apagar o aluno apaga as sessões.
export const studentSessions = pgTable("student_sessions", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id")
    .references(() => classStudents.id, { onDelete: "cascade" })
    .notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Erros dos ALUNOS (para o painel do professor). Apagados junto com o aluno.
export const wrongAnswers = pgTable(
  "wrong_answers",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    challengeId: integer("challenge_id").notNull(),
    habilidade: text("habilidade").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("wrong_answers_user_idx").on(t.userId)]
);
