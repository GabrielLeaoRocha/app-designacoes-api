import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Grid, Row, Col } from '../components/Grid';
import Text from '../components/Text';
import * as api from '../services/api';

export default function Reunioes() {
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await api.get('/reunioes?limit=10');
        if (mounted) setList(data);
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
          <Text style={{ fontSize: 20, fontWeight: '600' }}>Próximas reuniões</Text>
        </Col>
      </Row>
      {loading && (
        <Row><Col><ActivityIndicator /></Col></Row>
      )}
      {error && (
        <Row><Col><Text style={{ color: 'red' }}>{error}</Text></Col></Row>
      )}
      {!loading && !error && list.map((m) => (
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
