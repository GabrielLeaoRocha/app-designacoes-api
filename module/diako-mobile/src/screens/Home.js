import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Grid, Row, Col } from '../components/Grid';
import Text from '../components/Text';
import * as api from '../services/api';

/**
 * Home screen
 * - Shows a welcome title and next meetings (limit 3)
 */
export default function Home() {
  const [loading, setLoading] = useState(true);
  const [meetings, setMeetings] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await api.get('/reunioes?limit=3');
        if (mounted) setMeetings(data);
      } catch (e) {
        setError(String(e.message || e));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <Grid>
      <Row>
        <Col>
          <Text style={{ fontSize: 22, fontWeight: '600' }}>Olá!</Text>
          <Text>Próximas reuniões</Text>
        </Col>
      </Row>
      {loading && (
        <Row><Col><ActivityIndicator /></Col></Row>
      )}
      {error && (
        <Row><Col><Text style={{ color: 'red' }}>{error}</Text></Col></Row>
      )}
      {!loading && !error && meetings.map((m) => (
        <Row key={m.id}>
          <Col>
            <View style={{ padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 8 }}>
              <Text style={{ fontWeight: '600' }}>{m.data} • {m.tipo_reuniao}</Text>
              <Text>Horário: {m.horario}</Text>
            </View>
          </Col>
        </Row>
      ))}
    </Grid>
  );
}
