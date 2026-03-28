import { attributionData } from "@/lib/mock-data";
import ChannelBarChart from "@/components/charts/ChannelBarChart";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AttributionPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Channel Attribution</h1>

      <Card>
        <CardHeader>
          <CardTitle>Conversions & Revenue by Channel</CardTitle>
        </CardHeader>
        <CardContent>
          <ChannelBarChart data={attributionData} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Channel Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                <tr>
                  <th className="px-6 py-3">Channel</th>
                  <th className="px-6 py-3">Conversions</th>
                  <th className="px-6 py-3">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {attributionData.map((data) => (
                  <tr key={data.channel} className="border-b bg-white">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {data.channel}
                    </td>
                    <td className="px-6 py-4">{data.conversions}</td>
                    <td className="px-6 py-4">${data.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
