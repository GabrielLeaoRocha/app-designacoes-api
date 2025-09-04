import React from 'react';
import { Grid, Row, Col } from '../components/Grid';
import Text from '../components/Text';

export default function Notificacoes() {
  return (
    <Grid>
      <Row>
        <Col>
          <Text style={{ fontSize: 20, fontWeight: '600' }}>Notificações</Text>
          <Text>Sem notificações por enquanto.</Text>
        </Col>
      </Row>
    </Grid>
  );
}
