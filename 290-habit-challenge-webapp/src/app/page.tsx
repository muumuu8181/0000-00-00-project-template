import { getChallenges } from '@/lib/actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default async function Home() {
  const challenges = await getChallenges();

  return (
    <div className="space-y-8">
      <section className="text-center py-12">
        <h2 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-4">
          Build Better Habits Together
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Join 30-day challenges, track your progress, and stay motivated with your team.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {challenges.map((challenge: any) => (
          <Card key={challenge.id} className="flex flex-col h-full hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>{challenge.name}</CardTitle>
              <CardDescription>{challenge.duration} Days</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {challenge.description}
              </p>
            </CardContent>
            <CardFooter>
              <Link href={`/challenges/${challenge.id}`} className="w-full inline-flex justify-center items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium transition-colors">
                View Challenge
              </Link>
            </CardFooter>
          </Card>
        ))}
      </section>
    </div>
  );
}
