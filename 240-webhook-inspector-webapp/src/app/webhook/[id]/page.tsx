import WebhookDashboard from '@/components/WebhookDashboard';

export default async function WebhookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <WebhookDashboard id={id} />;
}
