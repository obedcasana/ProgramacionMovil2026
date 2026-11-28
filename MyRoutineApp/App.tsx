import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type CategoriaGasto = 'comida' | 'transporte' | 'ocio' | 'estudio';
type FiltroCategoria = 'todas' | CategoriaGasto;

interface Gasto {
  id: number;
  descripcion: string;
  categoria: CategoriaGasto;
  monto: number;
  pagado: boolean;
}

interface GastoEliminado {
  gasto: Gasto;
  indiceOriginal: number;
}

const GASTOS_INICIALES: Gasto[] = [
  { id: 1, descripcion: 'Almuerzo en cafetería', categoria: 'comida', monto: 120.0, pagado: true },
  { id: 2, descripcion: 'Bus de la semana', categoria: 'transporte', monto: 150.0, pagado: true },
  { id: 3, descripcion: 'Impresión de proyecto', categoria: 'estudio', monto: 85.0, pagado: false },
  { id: 4, descripcion: 'Cine con amigos', categoria: 'ocio', monto: 180.0, pagado: false },
  { id: 5, descripcion: 'Libro de cálculo', categoria: 'estudio', monto: 450.0, pagado: false },
  { id: 6, descripcion: 'Taxi de regreso', categoria: 'transporte', monto: 90.0, pagado: true },
  { id: 7, descripcion: 'Cena', categoria: 'comida', monto: 140.0, pagado: false },
  { id: 8, descripcion: 'Suscripción de música', categoria: 'ocio', monto: 99.0, pagado: true },
];

const PRESUPUESTO_INICIAL = 1500.0;
const PRESUPUESTO_MIN = 500;
const PRESUPUESTO_MAX = 5000;
const PASO_PRESUPUESTO = 100;
const MONEDA = 'L ';

export default function App() {
  const [gastos, setGastos] = useState<Gasto[]>(GASTOS_INICIALES);
  const [presupuesto, setPresupuesto] = useState<number>(PRESUPUESTO_INICIAL);
  const [categoriaActiva, setCategoriaActiva] = useState<FiltroCategoria>('todas');
  const [soloPendientes, setSoloPendientes] = useState<boolean>(false);
  const [cargando, setCargando] = useState<boolean>(true);
  const [eliminadoReciente, setEliminadoReciente] = useState<GastoEliminado | null>(null);

  const [descripcionInput, setDescripcionInput] = useState<string>('');
  const [montoInput, setMontoInput] = useState<string>('');
  const [categoriaInput, setCategoriaInput] = useState<CategoriaGasto>('comida');
  const [tocadoDescripcion, setTocadoDescripcion] = useState<boolean>(false);
  const [tocadoMonto, setTocadoMonto] = useState<boolean>(false);

  const disminuirPresupuesto = () => {
    setPresupuesto((prev) => Math.max(PRESUPUESTO_MIN, prev - PASO_PRESUPUESTO));
  };

  const aumentarPresupuesto = () => {
    setPresupuesto((prev) => Math.min(PRESUPUESTO_MAX, prev + PASO_PRESUPUESTO));
  };

  const puedeDisminuir = presupuesto > PRESUPUESTO_MIN;
  const puedeAumentar = presupuesto < PRESUPUESTO_MAX;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Mis gastos de la semana</Text>

      <View style={styles.tarjetaPresupuesto}>
        <Text style={styles.etiqueta}>Presupuesto semanal</Text>
        <Text style={styles.montoPresupuesto}>
          {MONEDA}
          {presupuesto.toFixed(2)}
        </Text>

        <View style={styles.filaBotones}>
          <Pressable
            onPress={disminuirPresupuesto}
            disabled={!puedeDisminuir}
            style={[
              styles.botonAjuste,
              !puedeDisminuir && styles.botonDeshabilitado,
            ]}
          >
            <Text style={styles.textoBoton}>−100</Text>
          </Pressable>

          <Pressable
            onPress={aumentarPresupuesto}
            disabled={!puedeAumentar}
            style={[
              styles.botonAjuste,
              !puedeAumentar && styles.botonDeshabilitado,
            ]}
          >
            <Text style={styles.textoBoton}>+100</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 56,
    backgroundColor: '#F4F6F9',
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A202C',
    marginBottom: 16,
  },
  tarjetaPresupuesto: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  etiqueta: {
    fontSize: 14,
    color: '#4A5568',
  },
  montoPresupuesto: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A202C',
  },
  filaBotones: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  botonAjuste: {
    flex: 1,
    backgroundColor: '#2B6CB0',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  botonDeshabilitado: {
    backgroundColor: '#A0AEC0',
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});
