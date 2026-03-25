import { sendDailyReview } from "@/lib/notifications/pushover";
import { NextResponse } from "next/server";

// fire-and-forget internal hits
async function hit(path: string, method: "GET"|"POST" = "GET", body?: any) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://softlybecoming.uk";
  const url = `${baseUrl}${path}`;
  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json", "X-Internal": process.env.CRON_SHARED_SECRET! },
    body: body ? JSON.stringify(body) : undefined,
  });
}

// Runs daily @ 07:00 UTC - schedules all posts with specific times
export async function GET() {
  const today = new Date();
  const utcDay = today.getUTCDay(); // 0=Sun, 1=Mon
  
  console.log(`🗓️ Daily dispatcher running for ${today.toISOString()}`);
  
  try {
    // 1) Schedule 3 social posts for different times today using Succulent scheduling
    const scheduledPosts = await schedulePostsWithTimes();
    
    // 2) Send daily email immediately
    await hit("/api/email/daily");
    
    // 3) Sunday-only: send due paid letters
    if (utcDay === 0) {
      await hit("/api/letters/send-due");
    }
    
    // 4) Monday-only: top up backlog + generate new shop pack
    if (utcDay === 1) {
      await hit("/api/letters/autoplan-batch", "POST", { weeks: 4 });
      await generateWeeklyPack();
    }

    await sendDailyReview({
      date: new Date().toISOString(),
      subscribers: {
        total: 0,
        newToday: 0,
        freeCount: 0,
        paidCount: 0
      },
      emails: {
        sent: 0,
        delivered: 0,
        opened: 0,
        openRate: 0,
        clickRate: 0
      },
      posts: {
        scheduled: scheduledPosts.length,
        posted: 0,
        engagement: 0
      },
      revenue: {
        today: 0,
        thisWeek: 0,
        thisMonth: 0
      },
      issues: [],
      tomorrowsContent: {
        morning: undefined,
        afternoon: undefined,
        evening: undefined,
        night: undefined,
        newsletter: undefined
      }
    });

    return NextResponse.json({
      ok: true,
      scheduledPosts: scheduledPosts.length,
      emailSent: true,
      weeklyLetters: utcDay === 0,
      autoplan: utcDay === 1,
      weeklyPack: utcDay === 1,
      posts: scheduledPosts
    });
    
  } catch (error) {
    console.error("Dispatcher error:", error);
    return NextResponse.json({ 
      ok: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
}

// Monday: generate one new quote pack, rotating through themes
async function generateWeeklyPack() {
  const themes = [
    "soft-strength-collection",
    "rebuilding-journey",
    "self-trust-quotes",
    "gentle-boundaries",
    "morning-affirmations",
  ];

  // Rotate theme based on ISO week number
  const now = new Date();
  const startOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((now.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getUTCDay() + 1) / 7);
  const packName = themes[weekNumber % themes.length];

  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://softlybecoming.uk";
    const response = await fetch(`${baseUrl}/api/generate/pack-direct`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.ADMIN_TOKEN}`,
      },
      body: JSON.stringify({ packName }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log(`Weekly pack generated: ${packName}`, result.message);
    } else {
      console.error(`Weekly pack generation failed: ${response.status}`);
    }
  } catch (error) {
    console.error("Weekly pack generation error:", error);
  }
}

async function schedulePostsWithTimes() {
  const now = new Date();

  // Best US/UK crossover times:
  // 13:00 UTC = 9am EST / 1pm GMT  (UK lunch, US morning start)
  // 17:00 UTC = 1pm EST / 5pm GMT  (US lunch, UK evening commute)
  // 21:00 UTC = 5pm EST / 9pm GMT  (US evening wind-down, UK late)
  const postingSlots = [
    { hour: 13, name: "morning-crossover", seed: Date.now() },
    { hour: 17, name: "afternoon-crossover", seed: Date.now() + 1000 },
    { hour: 21, name: "evening-crossover", seed: Date.now() + 2000 },
  ];

  const scheduledPosts = [];

  for (const { hour, name, seed } of postingSlots) {
    const time = new Date(Date.UTC(
      now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(),
      hour, 0, 0, 0
    ));

    // Skip slots that have already passed today
    if (time <= now) continue;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/posts/schedule-batch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Internal": process.env.CRON_SHARED_SECRET!
        },
        body: JSON.stringify({
          count: 1,
          startDate: time.toISOString(),
          seed,
          intervalHours: 0,
        })
      });

      if (response.ok) {
        const result = await response.json();
        scheduledPosts.push({ name, scheduledFor: time.toISOString(), result });
        console.log(`Scheduled ${name} post for ${time.toISOString()}`);
      } else {
        console.error(`Failed to schedule ${name} post: ${response.status}`);
      }
    } catch (error) {
      console.error(`Error scheduling ${name} post:`, error);
    }
  }

  return scheduledPosts;
}
