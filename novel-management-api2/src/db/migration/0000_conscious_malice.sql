CREATE TABLE "novels" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"user_account_id" varchar(100) NOT NULL,
	"title" varchar(255) NOT NULL,
	"text" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_accounts" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"google_id" varchar(255) NOT NULL,
	"image_url" varchar(255),
	"api_token" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"login_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_accounts_google_id_unique" UNIQUE("google_id")
);
