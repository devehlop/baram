ALTER TABLE "drivers" ALTER COLUMN "car_year" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "drivers" ALTER COLUMN "seats" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "drivers" ALTER COLUMN "child_seat" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "drivers" ALTER COLUMN "child_seat" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "drivers" ALTER COLUMN "pay_phone" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "drivers" ALTER COLUMN "pay_bank" DROP NOT NULL;