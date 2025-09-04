import React, { useState } from 'react';
import { View, TextInput, Button } from 'react-native';
import { Grid, Row, Col } from '../components/Grid';
import Text from '../components/Text';
import { useSession } from '../store/SessionContext';

export default function Login() {
  const { login } = useSession();
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');

  const onEntrar = () => {
    if (!fullName.trim()) return;
    // API fields are pt-BR per contract
    login({ nome_completo: fullName.trim(), apelido: nickname.trim() || undefined });
  };

  return (
    <Grid>
      <Row>
        <Col>
          <Text style={{ fontSize: 24, fontWeight: '600' }}>Bem-vindo ao Diako</Text>
        </Col>
      </Row>
      <Row>
        <Col>
          <Text>Nome completo</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Ex: João da Silva"
            style={{ borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginTop: 6 }}
          />
        </Col>
      </Row>
      <Row>
        <Col>
          <Text>Apelido (opcional)</Text>
          <TextInput
            value={nickname}
            onChangeText={setNickname}
            placeholder="Ex: João"
            style={{ borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginTop: 6 }}
          />
        </Col>
      </Row>
      <Row>
        <Col>
          <Button title="Entrar" onPress={onEntrar} />
        </Col>
      </Row>
    </Grid>
  );
}
