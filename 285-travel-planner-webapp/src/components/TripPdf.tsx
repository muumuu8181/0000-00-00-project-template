'use client';

import { Page, Text, View, Document, StyleSheet, PDFDownloadLink } from '@react-pdf/renderer';
import { Button } from '@/components/ui/Button';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';

const styles = StyleSheet.create({
  page: { flexDirection: 'column', backgroundColor: '#FFFFFF', padding: 30 },
  section: { margin: 10, padding: 10 },
  title: { fontSize: 24, marginBottom: 10 },
  subtitle: { fontSize: 18, marginBottom: 5, marginTop: 10, borderBottom: '1px solid #ccc' },
  text: { fontSize: 12, marginBottom: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  item: { marginBottom: 8 },
});

interface TripPdfProps {
  trip: any;
}

const TripDocument = ({ trip }: TripPdfProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.section}>
        <Text style={styles.title}>{trip.name}</Text>
        <Text style={styles.text}>
          {format(new Date(trip.startDate), 'MMM d, yyyy')} - {format(new Date(trip.endDate), 'MMM d, yyyy')}
        </Text>
        <Text style={styles.text}>Budget: ${trip.budget.toFixed(2)}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.subtitle}>Itinerary</Text>
        {trip.activities.length === 0 ? <Text style={styles.text}>No activities.</Text> : null}
        {trip.activities.map((act: any) => (
           <View key={act.id} style={styles.item}>
             <Text style={{ fontSize: 14 }}>• {act.name}</Text>
             <Text style={styles.text}>{format(new Date(act.date), 'MMM d')} {act.time ? `@ ${act.time}` : ''}</Text>
             {act.location && <Text style={styles.text}>Location: {act.location}</Text>}
             {act.notes && <Text style={{ fontSize: 10 }}>Note: {act.notes}</Text>}
           </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.subtitle}>Accommodations</Text>
        {trip.accommodations.length === 0 ? <Text style={styles.text}>No accommodations.</Text> : null}
        {trip.accommodations.map((acc: any) => (
          <View key={acc.id} style={styles.item}>
            <Text style={{ fontSize: 14 }}>• {acc.name}</Text>
            <Text style={styles.text}>{acc.address}</Text>
            <Text style={styles.text}>
              {format(new Date(acc.checkIn), 'MMM d')} - {format(new Date(acc.checkOut), 'MMM d')}
            </Text>
            {acc.notes && <Text style={{ fontSize: 10 }}>Note: {acc.notes}</Text>}
          </View>
        ))}
      </View>

       <View style={styles.section}>
        <Text style={styles.subtitle}>Packing List</Text>
        {trip.packingItems.length === 0 ? <Text style={styles.text}>No items.</Text> : null}
        {trip.packingItems.map((item: any) => (
          <Text key={item.id} style={styles.text}>
             [{item.isChecked ? 'x' : ' '}] {item.name}
          </Text>
        ))}
      </View>
    </Page>
  </Document>
);

export function TripPdfButton({ trip }: TripPdfProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <Button variant="outline" disabled>Loading PDF...</Button>;
  }

  return (
    <PDFDownloadLink document={<TripDocument trip={trip} />} fileName={`${trip.name.replace(/\s+/g, '_')}.pdf`}>
      {({ loading }) => (
        <Button variant="outline" disabled={loading}>
          {loading ? 'Generating PDF...' : 'Download PDF'}
        </Button>
      )}
    </PDFDownloadLink>
  );
}
