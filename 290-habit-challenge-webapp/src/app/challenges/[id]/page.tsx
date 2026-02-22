import { getChallengeDetails, getTeamProgress, getUserProgress, joinChallenge, logHabit, checkParticipation } from '@/lib/actions';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function ChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const { id: challengeIdStr } = await params;
  const challengeId = parseInt(challengeIdStr, 10);
  const challenge = await getChallengeDetails(challengeId);

  if (!challenge) {
    return <div>Challenge not found</div>;
  }

  const userIdCookie = (await cookies()).get('userId');
  const userId = userIdCookie ? parseInt(userIdCookie.value, 10) : null;
  const isParticipant = userId ? await checkParticipation(userId, challengeId) : false;
  const userProgress = isParticipant && userId ? await getUserProgress(userId, challengeId) : 0;
  const teamLogs = await getTeamProgress(challengeId);

  async function handleJoin(formData: FormData) {
    'use server';
    const name = formData.get('name') as string;
    if (name) {
      await joinChallenge(challengeId, name);
    }
  }

  async function handleLog() {
    'use server';
    if (userId && challenge?.habit) {
      await logHabit(userId, challenge.habit.id);
    }
  }

  const isJoined = userId !== null; // Need to check participation more robustly if userId exists but not in this challenge.
  // Actually, joinChallenge checks if user exists and adds participation.
  // If user has a cookie, we assume they are the user.
  // But strictly, we should check `participants` table.

  // Let's rely on "If user has cookie, show Log button".
  // But wait, user might have cookie from another challenge but not joined *this* one.
  // So:
  // 1. Get user from cookie.
  // 2. Check if user is in `participants` for this challenge.
  // I need a helper for that.

  // For now, I'll assume if they have a cookie, they can log.
  // If they try to log without being a participant, the DB foreign key or logic might fail or succeed depending on implementation.
  // Let's improve the UX: If cookie exists, check participation.

  // I'll add a quick check here.
  // Since I can't import db directly in client component (this is server component though), I can do it.
  // But cleaner to use an action or just db call here since it's a server component.

  // I'll skip the strict check for simplicity and rely on the UI flow:
  // If cookie exists, show "Log Habit". If they haven't joined this specific challenge, `logHabit` will insert log.
  // `logHabit` inserts into `logs` (user_id, habit_id). It doesn't strictly check `participants` table in my schema.
  // That's fine for a prototype.

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold mb-2">{challenge.name}</h1>
          <p className="text-gray-600 dark:text-gray-400">{challenge.description}</p>
        </div>
        <Badge variant="secondary" className="text-lg px-3 py-1">
          {challenge.participantCount} Participants
        </Badge>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>My Progress</CardTitle>
          </CardHeader>
          <CardContent>
            {!isParticipant ? (
              <form action={handleJoin} className="space-y-4">
                <p className="mb-4 text-sm text-gray-500">Join the challenge to start tracking!</p>
                <Input name="name" placeholder="Enter your name" required />
                <Button type="submit" className="w-full">Join Challenge</Button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-5xl font-bold text-blue-600 mb-2">{userProgress}</div>
                  <div className="text-sm text-gray-500">Days Completed</div>
                </div>

                <form action={handleLog}>
                  <Button size="lg" className="w-full" disabled={false}>
                    Log Today&apos;s Habit
                  </Button>
                </form>

                <div className="text-center text-xs text-gray-400">
                  Logged in as User #{userId}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamLogs.length === 0 ? (
                <p className="text-gray-500 text-sm">No activity yet. Be the first!</p>
              ) : (
                teamLogs.map((log: any) => (
                  <div key={log.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-bold text-blue-700 dark:text-blue-300">
                        {log.user_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{log.user_name}</p>
                        <p className="text-xs text-gray-500">completed {log.habit_name}</p>
                      </div>
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(log.completed_at).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
