import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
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

interface OpcionFiltro {
  valor: FiltroCategoria;
  etiqueta: string;
}

interface CategoriaMayor {
  categoria: CategoriaGasto;
  etiqueta: string;
  total: number;
}

const OPCIONES_FILTRO: OpcionFiltro[] = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'comida', etiqueta: 'Comida' },
  { valor: 'transporte', etiqueta: 'Transporte' },
  { valor: 'ocio', etiqueta: 'Ocio' },
  { valor: 'estudio', etiqueta: 'Estudio' },
];

const CATEGORIAS_ORDENADAS: CategoriaGasto[] = [
  'comida',
  'transporte',
  'ocio',
  'estudio',
];

const ETIQUETAS_CATEGORIA: Record<CategoriaGasto, string> = {
  comida: 'Comida',
  transporte: 'Transporte',
  ocio: 'Ocio',
  estudio: 'Estudio',
};

const COLORES_CATEGORIA: Record<CategoriaGasto, string> = {
  comida: '#D97706',
  transporte: '#2563EB',
  ocio: '#9333EA',
  estudio: '#059669',
};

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
const DURACION_CARGA_MS = 1500;
const DURACION_DESHACER_MS = 5000;
const MONEDA = 'L ';

function construirMensajeVacio(
  categoria: FiltroCategoria,
  soloPendientes: boolean
): string {
  if (categoria === 'todas') {
    return soloPendientes ? 'No hay gastos pendientes' : 'No hay gastos';
  }
  return soloPendientes
    ? `No hay gastos de ${categoria} pendientes`
    : `No hay gastos de ${categoria}`;
}

export default function App() {
  const [gastos, setGastos] = useState<Gasto[]>(GASTOS_INICIALES);
  const [siguienteId, setSiguienteId] = useState<number>(GASTOS_INICIALES.length + 1);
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

  useEffect(() => {
    const timer = setTimeout(() => {
      setCargando(false);
    }, DURACION_CARGA_MS);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!eliminadoReciente) {
      return;
    }

    const timer = setTimeout(() => {
      setEliminadoReciente(null);
    }, DURACION_DESHACER_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [eliminadoReciente]);

  const disminuirPresupuesto = () => {
    setPresupuesto((prev) => Math.max(PRESUPUESTO_MIN, prev - PASO_PRESUPUESTO));
  };

  const aumentarPresupuesto = () => {
    setPresupuesto((prev) => Math.min(PRESUPUESTO_MAX, prev + PASO_PRESUPUESTO));
  };

  const alternarPagado = (idGasto: number) => {
    setGastos((prev) =>
      prev.map((item) =>
        item.id === idGasto ? { ...item, pagado: !item.pagado } : item
      )
    );
  };

  const eliminarGasto = (idGasto: number) => {
    setGastos((prev) => {
      const indiceOriginal = prev.findIndex((item) => item.id === idGasto);
      if (indiceOriginal === -1) {
        return prev;
      }
      const gastoEliminado = prev[indiceOriginal];
      setEliminadoReciente({ gasto: gastoEliminado, indiceOriginal });
      return prev.filter((item) => item.id !== idGasto);
    });
  };

  const deshacerEliminacion = () => {
    if (!eliminadoReciente) {
      return;
    }

    const { gasto, indiceOriginal } = eliminadoReciente;

    setGastos((prev) => {
      const posicionSegura = Math.max(0, Math.min(indiceOriginal, prev.length));
      return [
        ...prev.slice(0, posicionSegura),
        gasto,
        ...prev.slice(posicionSegura),
      ];
    });

    setEliminadoReciente(null);
  };

  const errorDescripcion = useMemo<string | null>(() => {
    const limpia = descripcionInput.trim();
    if (limpia.length < 3) {
      return 'La descripción debe tener al menos 3 caracteres';
    }
    const duplicado = gastos.some(
      (gasto) =>
        gasto.categoria === categoriaInput &&
        gasto.descripcion.trim().toLowerCase() === limpia.toLowerCase()
    );
    if (duplicado) {
      return 'Ya existe un gasto con esa descripción en esta categoría';
    }
    return null;
  }, [descripcionInput, categoriaInput, gastos]);

  const errorMonto = useMemo<string | null>(() => {
    const texto = montoInput.trim();
    if (!/^\d+(\.\d{1,2})?$/.test(texto)) {
      return 'Ingrese un monto válido mayor que 0 con máximo dos decimales';
    }
    const numero = Number(texto);
    if (!Number.isFinite(numero) || numero <= 0) {
      return 'El monto debe ser mayor que 0';
    }
    return null;
  }, [montoInput]);

  const formularioValido = errorDescripcion === null && errorMonto === null;

  const agregarGasto = () => {
    if (!formularioValido) {
      return;
    }

    const nuevoGasto: Gasto = {
      id: siguienteId,
      descripcion: descripcionInput.trim(),
      categoria: categoriaInput,
      monto: Number(montoInput.trim()),
      pagado: false,
    };

    setGastos((prev) => [nuevoGasto, ...prev]);
    setSiguienteId((prev) => prev + 1);

    if (categoriaActiva !== 'todas' && categoriaActiva !== categoriaInput) {
      setCategoriaActiva('todas');
    }

    setDescripcionInput('');
    setMontoInput('');
    setTocadoDescripcion(false);
    setTocadoMonto(false);
  };

  const gastosFiltrados = useMemo<Gasto[]>(() => {
    return gastos.filter((gasto) => {
      const cumpleCategoria =
        categoriaActiva === 'todas' || gasto.categoria === categoriaActiva;
      const cumplePendiente = !soloPendientes || !gasto.pagado;
      return cumpleCategoria && cumplePendiente;
    });
  }, [gastos, categoriaActiva, soloPendientes]);

  const totalSemana = useMemo<number>(() => {
    return gastos.reduce((acum, gasto) => acum + gasto.monto, 0);
  }, [gastos]);

  const totalPendiente = useMemo<number>(() => {
    return gastos
      .filter((gasto) => !gasto.pagado)
      .reduce((acum, gasto) => acum + gasto.monto, 0);
  }, [gastos]);

  const totalVisible = useMemo<number>(() => {
    return gastosFiltrados.reduce((acum, gasto) => acum + gasto.monto, 0);
  }, [gastosFiltrados]);

  const porcentajeUsado = useMemo<number>(() => {
    return (totalSemana / presupuesto) * 100;
  }, [totalSemana, presupuesto]);

  const excedente = useMemo<number>(() => {
    return Math.max(0, totalSemana - presupuesto);
  }, [totalSemana, presupuesto]);

  const categoriaMayor = useMemo<CategoriaMayor>(() => {
    const totalesPorCategoria: Record<CategoriaGasto, number> = {
      comida: 0,
      transporte: 0,
      ocio: 0,
      estudio: 0,
    };

    for (const gasto of gastos) {
      totalesPorCategoria[gasto.categoria] += gasto.monto;
    }

    let mejorCategoria: CategoriaGasto = CATEGORIAS_ORDENADAS[0];
    let mayorMonto = totalesPorCategoria[mejorCategoria];

    for (const categoria of CATEGORIAS_ORDENADAS) {
      if (totalesPorCategoria[categoria] > mayorMonto) {
        mejorCategoria = categoria;
        mayorMonto = totalesPorCategoria[categoria];
      }
    }

    return {
      categoria: mejorCategoria,
      etiqueta: ETIQUETAS_CATEGORIA[mejorCategoria],
      total: mayorMonto,
    };
  }, [gastos]);

  const colorBarra =
    porcentajeUsado < 70
      ? '#16A34A'
      : porcentajeUsado <= 100
      ? '#EAB308'
      : '#DC2626';

  const anchoBarra = `${Math.min(porcentajeUsado, 100)}%` as const;
  const mensajeVacio = construirMensajeVacio(categoriaActiva, soloPendientes);
  const puedeDisminuir = presupuesto > PRESUPUESTO_MIN;
  const puedeAumentar = presupuesto < PRESUPUESTO_MAX;

  if (cargando) {
    return (
      <View style={styles.pantallaCarga}>
        <ActivityIndicator size="large" color="#2B6CB0" />
        <Text style={styles.textoCarga}>Cargando gastos…</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Mis gastos de la semana</Text>

      <View style={styles.tarjetaResumen}>
        <Text style={styles.subtitulo}>Resumen semanal</Text>

        <View style={styles.filaResumen}>
          <View style={styles.bloqueDato}>
            <Text style={styles.etiqueta}>Total gastado</Text>
            <Text style={styles.valorDato}>
              {MONEDA}
              {totalSemana.toFixed(2)}
            </Text>
          </View>

          <View style={styles.bloqueDato}>
            <Text style={styles.etiqueta}>Pendiente</Text>
            <Text style={styles.valorDato}>
              {MONEDA}
              {totalPendiente.toFixed(2)}
            </Text>
          </View>

          <View style={styles.bloqueDato}>
            <Text style={styles.etiqueta}>Visible</Text>
            <Text style={styles.valorDato}>
              {MONEDA}
              {totalVisible.toFixed(2)}
            </Text>
          </View>
        </View>

        <View style={styles.filaPorcentaje}>
          <Text style={styles.etiqueta}>Uso del presupuesto</Text>
          <Text style={styles.textoPorcentaje}>{porcentajeUsado.toFixed(1)} %</Text>
        </View>

        <View style={styles.contenedorBarra}>
          <View
            style={[
              styles.rellenoBarra,
              { width: anchoBarra, backgroundColor: colorBarra },
            ]}
          />
        </View>

        {excedente > 0 && (
          <Text style={styles.textoExcedente}>
            Excedió el presupuesto por {MONEDA}
            {excedente.toFixed(2)}
          </Text>
        )}

        <Text style={styles.textoCategoriaMayor}>
          Mayor gasto: {categoriaMayor.categoria} ({MONEDA}
          {categoriaMayor.total.toFixed(2)})
        </Text>
      </View>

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

      <View style={styles.tarjetaFormulario}>
        <Text style={styles.subtitulo}>Nuevo gasto</Text>

        <View style={styles.campoFormulario}>
          <Text style={styles.etiqueta}>Descripción</Text>
          <TextInput
            value={descripcionInput}
            onChangeText={(texto) => {
              if (!tocadoDescripcion) {
                setTocadoDescripcion(true);
              }
              setDescripcionInput(texto);
            }}
            placeholder="Ej. Almuerzo ejecutivo"
            style={styles.input}
          />
          {tocadoDescripcion && errorDescripcion && (
            <Text style={styles.textoError}>{errorDescripcion}</Text>
          )}
        </View>

        <View style={styles.campoFormulario}>
          <Text style={styles.etiqueta}>Monto</Text>
          <TextInput
            value={montoInput}
            onChangeText={(texto) => {
              if (!tocadoMonto) {
                setTocadoMonto(true);
              }
              setMontoInput(texto);
            }}
            placeholder="Ej. 125.50"
            keyboardType="decimal-pad"
            style={styles.input}
          />
          {tocadoMonto && errorMonto && (
            <Text style={styles.textoError}>{errorMonto}</Text>
          )}
        </View>

        <View style={styles.campoFormulario}>
          <Text style={styles.etiqueta}>Categoría</Text>
          <View style={styles.filaCategoriasForm}>
            {CATEGORIAS_ORDENADAS.map((categoria) => {
              const seleccionada = categoriaInput === categoria;
              return (
                <Pressable
                  key={categoria}
                  onPress={() => setCategoriaInput(categoria)}
                  style={[
                    styles.chipCategoriaForm,
                    seleccionada && {
                      backgroundColor: COLORES_CATEGORIA[categoria],
                      borderColor: COLORES_CATEGORIA[categoria],
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.textoChipForm,
                      seleccionada && styles.textoChipFormActiva,
                    ]}
                  >
                    {ETIQUETAS_CATEGORIA[categoria]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={agregarGasto}
          disabled={!formularioValido}
          style={[
            styles.botonAgregar,
            !formularioValido && styles.botonDeshabilitado,
          ]}
        >
          <Text style={styles.textoBoton}>Agregar gasto</Text>
        </Pressable>
      </View>

      {eliminadoReciente && (
        <View style={styles.bannerDeshacer}>
          <Text style={styles.textoBannerDeshacer}>
            Se eliminó «{eliminadoReciente.gasto.descripcion}».
          </Text>
          <Pressable onPress={deshacerEliminacion} style={styles.botonDeshacer}>
            <Text style={styles.textoBotonDeshacer}>Deshacer</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.seccion}>
        <Text style={styles.subtitulo}>Categorías</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filaFiltros}
        >
          {OPCIONES_FILTRO.map((opcion) => {
            const activa = categoriaActiva === opcion.valor;
            return (
              <Pressable
                key={opcion.valor}
                onPress={() => setCategoriaActiva(opcion.valor)}
                style={[
                  styles.chipFiltro,
                  activa && styles.chipFiltroActivo,
                ]}
              >
                <Text
                  style={[
                    styles.textoFiltro,
                    activa && styles.textoFiltroActivo,
                  ]}
                >
                  {opcion.etiqueta}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.filaSwitch}>
          <Text style={styles.textoSwitch}>Solo pendientes</Text>
          <Switch
            value={soloPendientes}
            onValueChange={setSoloPendientes}
          />
        </View>
      </View>

      <View style={styles.seccion}>
        <Text style={styles.subtitulo}>Gastos</Text>
        {gastosFiltrados.length === 0 ? (
          <View style={styles.tarjetaVacia}>
            <Text style={styles.textoVacio}>{mensajeVacio}</Text>
          </View>
        ) : (
          <View style={styles.listaGastos}>
            {gastosFiltrados.map((gasto, indice) => {
              const colorCategoria = COLORES_CATEGORIA[gasto.categoria];
              return (
                <View key={gasto.id} style={styles.tarjetaGasto}>
                  <View style={styles.encabezadoGasto}>
                    <Text style={styles.posicionGasto}>#{indice + 1}</Text>
                    <Text
                      style={[
                        styles.badgeCategoria,
                        { backgroundColor: colorCategoria },
                      ]}
                    >
                      {gasto.categoria}
                    </Text>
                    <Text
                      style={[
                        styles.estadoGasto,
                        gasto.pagado ? styles.estadoPagado : styles.estadoPendiente,
                      ]}
                    >
                      {gasto.pagado ? 'Pagado' : 'Pendiente'}
                    </Text>
                  </View>

                  <Text style={styles.descripcionGasto}>{gasto.descripcion}</Text>
                  <Text style={styles.montoGasto}>
                    {MONEDA}
                    {gasto.monto.toFixed(2)}
                  </Text>

                  <View style={styles.filaAccionesGasto}>
                    <Pressable
                      onPress={() => alternarPagado(gasto.id)}
                      style={styles.botonAlternar}
                    >
                      <Text style={styles.textoBotonAlternar}>
                        {gasto.pagado ? 'Marcar como pendiente' : 'Marcar como pagado'}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => eliminarGasto(gasto.id)}
                      style={styles.botonEliminar}
                    >
                      <Text style={styles.textoBotonEliminar}>Eliminar</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantallaCarga: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6F9',
    gap: 12,
  },
  textoCarga: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
  },
  container: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 56,
    backgroundColor: '#F4F6F9',
    gap: 16,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A202C',
  },
  tarjetaResumen: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  filaResumen: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  bloqueDato: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    gap: 4,
  },
  valorDato: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A202C',
  },
  filaPorcentaje: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textoPorcentaje: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A202C',
  },
  contenedorBarra: {
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  rellenoBarra: {
    height: '100%',
    borderRadius: 999,
  },
  textoExcedente: {
    color: '#DC2626',
    fontWeight: '700',
    fontSize: 14,
  },
  textoCategoriaMayor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
  },
  tarjetaPresupuesto: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  etiqueta: {
    fontSize: 13,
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
  tarjetaFormulario: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  campoFormulario: {
    gap: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1A202C',
    backgroundColor: '#F8FAFC',
  },
  textoError: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '600',
  },
  filaCategoriasForm: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipCategoriaForm: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBD5E0',
    backgroundColor: '#FFFFFF',
  },
  textoChipForm: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D3748',
  },
  textoChipFormActiva: {
    color: '#FFFFFF',
  },
  botonAgregar: {
    backgroundColor: '#2B6CB0',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 2,
  },
  bannerDeshacer: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  textoBannerDeshacer: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '500',
  },
  botonDeshacer: {
    backgroundColor: '#38BDF8',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  textoBotonDeshacer: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 13,
  },
  seccion: {
    gap: 10,
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A202C',
  },
  filaFiltros: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chipFiltro: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CBD5E0',
  },
  chipFiltroActivo: {
    backgroundColor: '#2B6CB0',
    borderColor: '#2B6CB0',
  },
  textoFiltro: {
    color: '#2D3748',
    fontWeight: '600',
    fontSize: 14,
  },
  textoFiltroActivo: {
    color: '#FFFFFF',
  },
  filaSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  textoSwitch: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A202C',
  },
  tarjetaVacia: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  textoVacio: {
    fontSize: 15,
    color: '#4A5568',
    fontWeight: '500',
  },
  listaGastos: {
    gap: 12,
  },
  tarjetaGasto: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  encabezadoGasto: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  posicionGasto: {
    fontWeight: '700',
    color: '#4A5568',
    fontSize: 14,
  },
  badgeCategoria: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    overflow: 'hidden',
    textTransform: 'capitalize',
  },
  estadoGasto: {
    fontSize: 12,
    fontWeight: '700',
  },
  estadoPagado: {
    color: '#059669',
  },
  estadoPendiente: {
    color: '#D97706',
  },
  descripcionGasto: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A202C',
  },
  montoGasto: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2D3748',
  },
  filaAccionesGasto: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  botonAlternar: {
    flex: 1,
    backgroundColor: '#EDF2F7',
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBotonAlternar: {
    color: '#1A202C',
    fontWeight: '600',
    fontSize: 13,
  },
  botonEliminar: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBotonEliminar: {
    color: '#B91C1C',
    fontWeight: '700',
    fontSize: 13,
  },
});