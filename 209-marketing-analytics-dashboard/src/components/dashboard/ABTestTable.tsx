import { ABTestResult } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Props {
  tests: ABTestResult[];
}

export function ABTestTable({ tests }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>A/B Test Results</CardTitle>
        <CardDescription>
          Active and completed experiments.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-700">
              <tr>
                <th className="px-6 py-3">Experiment</th>
                <th className="px-6 py-3">Variant A</th>
                <th className="px-6 py-3">Variant B</th>
                <th className="px-6 py-3">Winner</th>
                <th className="px-6 py-3">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {tests.map((test) => (
                <tr key={test.id} className="border-b bg-white">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {test.name}
                  </td>
                  <td className="px-6 py-4">
                    {test.variantA.conversionRate}% ({test.variantA.conversions})
                  </td>
                  <td className="px-6 py-4">
                    {test.variantB.conversionRate}% ({test.variantB.conversions})
                  </td>
                  <td className="px-6 py-4 font-bold">
                    {test.winner === 'A' ? 'Variant A' : test.winner === 'B' ? 'Variant B' : 'Inconclusive'}
                  </td>
                  <td className="px-6 py-4">{test.confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
