import { handleSchedule } from "@vercel/schedules";
import { dispatchUpcomingScheduleReminders } from "@/lib/email-reminders";

export const POST = handleSchedule(async (metadata) => {
  await dispatchUpcomingScheduleReminders(metadata.executionId);
});
