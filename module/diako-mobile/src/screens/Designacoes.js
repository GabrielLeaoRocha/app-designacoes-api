import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Button, View } from 'react-native';
import { Grid, Row, Col } from '../components/Grid';
import Text from '../components/Text';
import * as api from '../services/api';
import { useSession } from '../store/SessionContext';

export default function Designacoes() {
  const { userId } = useSession();
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState([]);
  const [mine, setMine] = useState([]);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [p, m] = await Promise.all([
        api.get('/atribuicoes/pendentes', { 'x-user-id': userId }),
        api.get('/atribuicoes/minhas', { 'x-user-id': userId }),
      ]);
      setPending(p);
      setMine(m);
    } catch (e) {
      setError(String(e.message || e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!userId) return;
      await load();
    })();
    return () => { mounted = false; };
  }, [userId]);

  const onAccept = async (id) => {
    try {
      await api.post(`/atribuicoes/${id}/aceitar`, {}, { 'x-user-id': userId });
      await load();
    } catch (e) {
      setError(String(e.message || e));
    }
  };

  const onDecline = async (id) => {
    try {
      await api.post(`/atribuicoes/${id}/recusar`, {}, { 'x-user-id': userId });
      await load();
    } catch (e) {
      setError(String(e.message || e));
    }
  };

  return (
    <Grid>
      <Row>
        <Col>
          <Text style={{ fontSize: 20, fontWeight: '600' }}>Pendentes</Text>
        </Col>
      </Row>
      {loading && (
        <Row><Col><ActivityIndicator /></Col></Row>
      )}
      {error && (
        <Row><Col><Text style={{ color: 'red' }}>{error}</Text></Col></Row>
      )}
      {!loading && !error && pending.length === 0 && (
        <Row><Col><Text>Nenhuma pendente.</Text></Col></Row>
      )}
      {!loading && !error && pending.map((a) => (
        <Row key={a.id}>
          <Col>
            <View style={{ padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 8 }}>
              <Text style={{ fontWeight: '600' }}>{a.tipo_nome}</Text>
              <Text>{a.data} • {a.tipo_reuniao} • {a.horario}</Text>
              <View style={{ flexDirection: 'row', marginTop: 8, gap: 8 }}>
                <Button title="Aceitar" onPress={() => onAccept(a.id)} />
                <View style={{ width: 8 }} />
                <Button title="Recusar" color="#b00" onPress={() => onDecline(a.id)} />
              </View>
            </View>
          </Col>
        </Row>
      ))}

      <Row>
        <Col>
          <Text style={{ fontSize: 20, fontWeight: '600', marginTop: 16 }}>Minhas futuras</Text>
        </Col>
      </Row>
      {!loading && !error && mine.length === 0 && (
        <Row><Col><Text>Sem futuras designações.</Text></Col></Row>
      )}
      {!loading && !error && mine.map((a) => (
        <Row key={a.id}>
          <Col>
            <View style={{ padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 8 }}>
              <Text style={{ fontWeight: '600' }}>{a.tipo_nome}</Text>
              <Text>{a.data} • {a.tipo_reuniao} • {a.horario}</Text>
              <Text>Status: {a.status}</Text>
            </View>
          </Col>
        </Row>
      ))}
    </Grid>
  );
}
