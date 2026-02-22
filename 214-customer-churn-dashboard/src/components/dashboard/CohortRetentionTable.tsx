"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { getCohorts } from "@/lib/data";

const CohortRetentionTable = () => {
  const cohorts = getCohorts();

  const getBackgroundColor = (retention: number) => {
    if (retention >= 90) return 'bg-green-100 text-green-800';
    if (retention >= 75) return 'bg-yellow-100 text-yellow-800';
    if (retention >= 50) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Cohort Retention</CardTitle>
        <CardDescription>User retention by month of acquisition</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="text-xs uppercase bg-gray-50 text-gray-700">
            <tr>
              <th className="px-4 py-3 border">Cohort</th>
              <th className="px-4 py-3 border">Users</th>
              {Array.from({ length: 5 }).map((_, i) => (
                <th key={i} className="px-4 py-3 border">Month {i}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((cohort, index) => (
              <tr key={index} className="bg-white border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium border">{cohort.date}</td>
                <td className="px-4 py-3 border">{cohort.initialSize}</td>
                {cohort.retention.map((rate, i) => (
                  <td key={i} className={`px-4 py-3 text-center border font-semibold ${getBackgroundColor(rate)}`}>
                    {rate}%
                  </td>
                ))}
                {/* Fill empty cells */}
                {Array.from({ length: 5 - cohort.retention.length }).map((_, i) => (
                   <td key={`empty-${i}`} className="px-4 py-3 bg-gray-50 border"></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
};

export default CohortRetentionTable;
