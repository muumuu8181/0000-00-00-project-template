"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getWinBackCampaigns } from "@/lib/data";

const WinBackCampaigns = () => {
  const campaigns = getWinBackCampaigns();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Win-Back Campaigns</CardTitle>
        <CardDescription>Performance of active and past campaigns</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Campaign Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Targeted</TableHead>
              <TableHead className="text-right">Success Rate</TableHead>
              <TableHead className="text-right">Revenue Recovered</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaigns.map((campaign) => (
              <TableRow key={campaign.id}>
                <TableCell className="font-medium">{campaign.name}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    campaign.status === 'Active' ? 'bg-green-100 text-green-800' :
                    campaign.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {campaign.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">{campaign.targetedUsers}</TableCell>
                <TableCell className="text-right">{campaign.successRate}%</TableCell>
                <TableCell className="text-right">${campaign.revenueRecovered.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default WinBackCampaigns;
