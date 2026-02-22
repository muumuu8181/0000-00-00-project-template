import { campaigns } from "@/lib/mock-data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CampaignsPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
      <Card>
        <CardHeader>
          <CardTitle>Campaign Performance</CardTitle>
          <CardDescription>
            List of all active and past campaigns.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">CTR</th>
                  <th className="px-6 py-3">Impressions</th>
                  <th className="px-6 py-3">Clicks</th>
                  <th className="px-6 py-3">Conversions</th>
                  <th className="px-6 py-3">Spend</th>
                  <th className="px-6 py-3">ROI</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign) => (
                  <tr key={campaign.id} className="border-b bg-white">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {campaign.name}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold
                        ${campaign.status === 'active' ? 'bg-green-100 text-green-800' :
                          campaign.status === 'paused' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'}`}>
                        {campaign.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">{campaign.ctr}%</td>
                    <td className="px-6 py-4">{campaign.impressions.toLocaleString()}</td>
                    <td className="px-6 py-4">{campaign.clicks.toLocaleString()}</td>
                    <td className="px-6 py-4">{campaign.conversions}</td>
                    <td className="px-6 py-4">${campaign.spend}</td>
                    <td className="px-6 py-4">{campaign.roi}x</td>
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
