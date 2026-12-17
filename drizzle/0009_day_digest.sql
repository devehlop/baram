CREATE TABLE "day_digests" (
	"chat_id" bigint NOT NULL,
	"day" text NOT NULL,
	"message_id" bigint NOT NULL,
	"max_mid" text,
	"last_text" text NOT NULL,
	"shown_trips" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "day_digests_chat_id_day_pk" PRIMARY KEY("chat_id","day")
);
--> statement-breakpoint
CREATE TABLE "day_subscriptions" (
	"chat_id" bigint NOT NULL,
	"direction_id" integer NOT NULL,
	"from_side" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"off_at" timestamp with time zone,
	"off_reason" text,
	CONSTRAINT "day_subscriptions_chat_id_direction_id_from_side_pk" PRIMARY KEY("chat_id","direction_id","from_side")
);
--> statement-breakpoint
ALTER TABLE "day_subscriptions" ADD CONSTRAINT "day_subscriptions_direction_id_directions_id_fk" FOREIGN KEY ("direction_id") REFERENCES "public"."directions"("id") ON DELETE no action ON UPDATE no action;