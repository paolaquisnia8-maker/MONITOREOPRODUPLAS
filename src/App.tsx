import React, { useEffect, useState, useRef } from 'react';

import styled from 'styled-components';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import ParameterCard from './ParameterCard';
import { ref, onValue } from 'firebase/database';
import { database } from './firebaseConfig';


// Estilos mejorados
const AppContainer = styled.div`
  min-height: 100vh;
  background: #dee2e6;
  padding: 1rem;
  color: #222222;
  position: relative;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;

  @media (min-width: 768px) {
    padding: 2rem;
  }
`;

const Header = styled.h1`
  color: #111111;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
  margin-bottom: 1.5rem;
  font-size: 1.8rem;
  font-weight: 600;
  text-align: center;
  width: 100%;

  @media (min-width: 768px) {
    font-size: 2.5rem;
    margin-bottom: 2rem;
  }
`;

const Section = styled.div`
  margin-bottom: 2rem;

  @media (min-width: 768px) {
    margin-bottom: 3rem;
  }
`;

const SectionTitle = styled.h2`
  color: #444444;
  text-transform: uppercase;
  font-size: 1rem;
  margin-bottom: 1rem;
  border-bottom: 2px solid #4a4f54;
  padding-bottom: 0.5rem;

  @media (min-width: 768px) {
    font-size: 1.2rem;
    margin-bottom: 1.5rem;
  }
`;

const ParameterGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;

  @media (min-width: 768px) {
    gap: 1.5rem;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: #6c757d;
  border-radius: 12px;
  padding: 1.5rem;
  width: 90%;
  max-width: 1200px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  position: relative;

  @media (min-width: 768px) {
    padding: 2rem;
    width: 80%;
  }
`;

const CloseButton = styled.button`
  background: #ff4444;
  border: none;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  position: absolute;
  top: 1rem;
  right: 1rem;
  transition: all 0.2s;

  &:hover {
    background: #cc0000;
    transform: scale(1.05);
  }
`;

// Estilos para las pestañas mejoradas
const TabsContainer = styled.div`
  display: flex;
  margin-bottom: 1.5rem;
  background-color: #eee;
  color: #333;
  overflow-x: auto;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: 768px) {
    margin-bottom: 2rem;
  }
`;

const TabScrollContainer = styled.div`
  display: flex;
  flex: 1;
  min-width: 100%;
`;

const Tab = styled.button<{ active: boolean }>`
  min-width: 90px;
  padding: 0.8rem 0.5rem;
  border: none;
   background: ${props => props.active ? '#d1d1d1' : '#e6e6e6'};  // tonos de gris
  color: ${props => props.active ? '#000000' : '#333333'};       // texto más oscuro
  font-weight: ${props => props.active ? '600' : '400'};
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-size: 0.75rem;
  white-space: nowrap;
  flex-shrink: 0;
  text-align: center;

  &:hover {
    background: ${props => props.active ? '#4a4f54' : '#42484e'};
  }

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 3px;
    background: ${props => props.active ? '#20c997' : 'transparent'};
    transition: all 0.3s ease;
  }

  @media (min-width: 480px) {
    min-width: 100px;
    font-size: 0.8rem;
    padding: 0.8rem;
  }

  @media (min-width: 768px) {
    min-width: 120px;
    font-size: 0.9rem;
    padding: 1rem;
  }
`;

// Tipos para las líneas de producción
type ProductionLine = {
  id: string;
  name: string;
  voltageL12: number;
  voltageL23: number;
  voltageL31: number;
  currentL1: number;
  currentL2: number;
  currentL3: number;
  activePower: number;
  reactivePower: number;
  apparentPower: number;
  powerFactor: number;
  frequency: number;
  voltageHistory: { time: string, value: number }[];
  currentHistory: { time: string, value: number }[];
  powerActiveHistory: { time: string, value: number }[];
  powerReactiveHistory: { time: string, value: number }[];
  powerApparentHistory: { time: string, value: number }[];
  frequencyHistory: { time: string, value: number }[];
  powerFactorHistory: { time: string, value: number }[];
  firebaseVoltageHistory: { time: string, value: number }[];
  firebaseCurrentHistory: { time: string, value: number }[];
  firebasePowerActiveHistory: { time: string, value: number }[];
  firebasePowerReactiveHistory: { time: string, value: number }[];
  firebaseFrequencyHistory: { time: string, value: number }[];
  firebasePowerFactorHistory: { time: string, value: number }[];
};


const App: React.FC = () => {
  // Estado para la línea activa
  const [activeLine, setActiveLine] = useState<string>('line1');
  const [showHistorial, setShowHistorial] = useState(false);
  const [historialAlertas, setHistorialAlertas] = useState<Record<string, any[]>>({});
  const [alertaConfirmada, setAlertaConfirmada] = useState(false);
  const mapeoLineas: Record<string, string> = {
    line1: 'linea_p',
    line2: 'linea_s',
    line3: 'linea_t',
    line4: 'linea_c',
    line5: 'linea_q'
  };  
  // Estado para el modal
  const [selectedParameter, setSelectedParameter] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedLineForModal, setSelectedLineForModal] = useState<string>('line1');
  const [alertasPorLinea, setAlertasPorLinea] = useState<Record<string, { mensaje: string }>>({});
  // Referencia para el scroll de pestañas
  const tabsRef = useRef<HTMLDivElement>(null);
   // Referencia para controlar almacenamiento cada 5 minutos por línea
  const lastStoredTimeRef = useRef<Record<string, number>>({
  line1: 0,
  line2: 0,
  line3: 0,
  line4: 0,
  line5: 0
  });
  // Guarda el último timestamp por línea y parámetro


  // Estado para todas las líneas de producción
  const [productionLines, setProductionLines] = useState<Record<string, ProductionLine>>({
    line1: {
      id: 'line1',
      name: 'Acometida General',
      voltageL12: 0,
      voltageL23: 0,
      voltageL31: 0,
      currentL1: 0,
      currentL2: 0,
      currentL3: 0,
      activePower: 0,
      reactivePower: 0,
      apparentPower: 0,
      powerFactor: 0,
      frequency: 0,
      voltageHistory: [],
      currentHistory: [],
      powerActiveHistory: [],
      powerReactiveHistory: [],
      powerApparentHistory: [],
      frequencyHistory: [],
      powerFactorHistory: [],
      firebaseVoltageHistory: [],
      firebaseCurrentHistory: [],
      firebasePowerActiveHistory: [],
      firebasePowerReactiveHistory: [],
      firebaseFrequencyHistory: [],
      firebasePowerFactorHistory: []
    },
    line2: {
      id: 'line2',
      name: 'Línea de cintas',
      voltageL12: 0,
      voltageL23: 0,
      voltageL31: 0,
      currentL1: 0,
      currentL2: 0,
      currentL3: 0,
      activePower: 0,
      reactivePower: 0,
      apparentPower: 0,
      powerFactor: 0,
      frequency: 0,
      voltageHistory: [],
      currentHistory: [],
      powerActiveHistory: [],
      powerReactiveHistory: [],
      powerApparentHistory: [],
      frequencyHistory: [],
      powerFactorHistory: [],
      firebaseVoltageHistory: [],
      firebaseCurrentHistory: [],
      firebasePowerActiveHistory: [],
      firebasePowerReactiveHistory: [],
      firebaseFrequencyHistory: [],
      firebasePowerFactorHistory: []
    },
    line3: {
      id: 'line3',
      name: 'Línea Manguera 1',
      voltageL12: 0,
      voltageL23: 0,
      voltageL31: 0,
      currentL1: 0,
      currentL2: 0,
      currentL3: 0,
      activePower: 0,
      reactivePower: 0,
      apparentPower: 0,
      powerFactor: 0,
      frequency: 0,
      voltageHistory: [],
      currentHistory: [],
      powerActiveHistory: [],
      powerReactiveHistory: [],
      powerApparentHistory: [],
      frequencyHistory: [],
      powerFactorHistory: [],
      firebaseVoltageHistory: [],
      firebaseCurrentHistory: [],
      firebasePowerActiveHistory: [],
      firebasePowerReactiveHistory: [],
      firebaseFrequencyHistory: [],
      firebasePowerFactorHistory: []
    },
    line4: {
      id: 'line4',
      name: 'Línea Manguera 2',
      voltageL12: 0,
      voltageL23: 0,
      voltageL31: 0,
      currentL1: 0,
      currentL2: 0,
      currentL3: 0,
      activePower: 0,
      reactivePower: 0,
      apparentPower: 0,
      powerFactor: 0,
      frequency: 0,
      voltageHistory: [],
      currentHistory: [],
      powerActiveHistory: [],
      powerReactiveHistory: [],
      powerApparentHistory: [],
      frequencyHistory: [],
      powerFactorHistory: [],
      firebaseVoltageHistory: [],
      firebaseCurrentHistory: [],
      firebasePowerActiveHistory: [],
      firebasePowerReactiveHistory: [],
      firebaseFrequencyHistory: [],
      firebasePowerFactorHistory: []
    },
    line5: {
      id: 'line5',
      name: 'Línea Manguera 3',
      voltageL12: 0,
      voltageL23: 0,
      voltageL31: 0,
      currentL1: 0,
      currentL2: 0,
      currentL3: 0,
      activePower: 0,
      reactivePower: 0,
      apparentPower: 0,
      powerFactor: 0,
      frequency: 0,
      voltageHistory: [],
      currentHistory: [],
      powerActiveHistory: [],
      powerReactiveHistory: [],
      powerApparentHistory: [],
      frequencyHistory: [],
      powerFactorHistory: [],
      firebaseVoltageHistory: [],
      firebaseCurrentHistory: [],
      firebasePowerActiveHistory: [],
      firebasePowerReactiveHistory: [],
      firebaseFrequencyHistory: [],
      firebasePowerFactorHistory: []
    }
  });const cargarHistorialDesdeFirebase = (lineId: string, firebasePath: string) => {
    const refHistorial = ref(database, `registros_15min/${firebasePath}`);
    onValue(refHistorial, (snapshot) => {
      const data = snapshot.val();
      if (!data) return;
  
      const entries: { 
        time: string; 
        voltage: number; 
        current: number; 
        power: number; 
        reactive: number; 
        frequency: number; 
        factor: number; 
      }[] = []
      for (let i = 0; i < 9; i++) {
        const value = data[i];
        if (value && value.timestamp) {
          entries.push({
            time: value.timestamp,
            voltage: value.VC1 || value.VS1 || value.VT1 || value.VQ1 || value.VP1 || 0,
            current: value.IC1 || value.IS1 || value.IT1 || value.IQ1 || value.IP1 || 0,
            power: value.PiC || value.PiS || value.PiT || value.PiQ || value.PiP || 0,
            reactive: value.QiC || value.QiS || value.QiT || value.QiQ || value.QiP || 0,
            frequency: value.FrC || value.FrS || value.FrT || value.FrQ || value.FrP || 0,
            factor: value.FPC || value.FPS || value.FPT || value.FPQ || value.FPP || 0
          });
        }
      }
  
      setProductionLines(prev => ({
        ...prev,
        [lineId]: {
          ...prev[lineId],
          firebaseVoltageHistory: entries.map(e => ({ time: e.time, value: e.voltage })),
          firebaseCurrentHistory: entries.map(e => ({ time: e.time, value: e.current })),
          firebasePowerActiveHistory: entries.map(e => ({ time: e.time, value: e.power })),
          firebasePowerReactiveHistory: entries.map(e => ({ time: e.time, value: e.reactive })),
          firebaseFrequencyHistory: entries.map(e => ({ time: e.time, value: e.frequency })),
          firebasePowerFactorHistory: entries.map(e => ({ time: e.time, value: e.factor }))
        }
      }));
    });
  };
  
 
  // Conexión a Firebase para cada línea
  useEffect(() => {
    const unsubscribeFunctions: (() => void)[] = [];
    // Lectura de alertas por línea
    const loadHistorialAlertas = () => {
      const lineas = ['linea_c', 'linea_t', 'linea_s', 'linea_q', 'linea_p'];
      lineas.forEach((linea) => {
        const refHistorial = ref(database, `alertas_historial/${linea}`);
        onValue(refHistorial, (snapshot) => {
          const data = snapshot.val();
          if (data) {
            setHistorialAlertas(prev => ({
              ...prev,
              [linea]: Object.values(data)
            }));
          }
        });
      });
    };
    loadHistorialAlertas();

const alertaRefs = [
  { ruta: 'alertas_historial/linea_c/0', linea: 'line4' },
  { ruta: 'alertas_historial/linea_t/0', linea: 'line3' },
  { ruta: 'alertas_historial/linea_s/0', linea: 'line2' },
  { ruta: 'alertas_historial/linea_q/0', linea: 'line5' },
  { ruta: 'alertas_historial/linea_p/0', linea: 'line1' },
];

alertaRefs.forEach(({ ruta, linea }) => {
  const refAlerta = ref(database, ruta);
  const unsubscribe = onValue(refAlerta, (snapshot) => {
    const data = snapshot.val();
    if (data && data.mensaje) {
      const mensajeNuevo = data.mensaje.toLowerCase();
      const mensajeActual = alertasPorLinea[linea]?.mensaje?.toLowerCase() || '';
    
      const esCritico = mensajeNuevo.includes('critico');
      const yaConfirmada = alertaConfirmada;
    
      // Solo actualiza si no es crítico o si el crítico ya fue confirmado
      if (!esCritico || (esCritico && !yaConfirmada && mensajeNuevo !== mensajeActual)) {
        setAlertasPorLinea((prev) => ({
          ...prev,
          [linea]: { mensaje: data.mensaje }
        }));
        // Marcar como no confirmada si es crítico
        if (esCritico) setAlertaConfirmada(false);
      }
    }
    
  });
  unsubscribeFunctions.push(unsubscribe);
});
  // Cargar registros históricos cada 15 min para todas las líneas
cargarHistorialDesdeFirebase('line1', 'linea_p');
cargarHistorialDesdeFirebase('line2', 'linea_s');
cargarHistorialDesdeFirebase('line3', 'linea_t');
cargarHistorialDesdeFirebase('line4', 'linea_c');
cargarHistorialDesdeFirebase('line5', 'linea_q');


    // Línea 1 (datos originales)
    const line1Ref = ref(database, 'lectura_actual');
    const unsubscribeLine1 = onValue(line1Ref, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        updateLineData('line1', data, 'VP1', 'VP2', 'VP3', 'IP1', 'IP2', 'IP3', 'PiP', 'QiP', 'SiP', 'FPP', 'FrP');
      }
    });
    unsubscribeFunctions.push(unsubscribeLine1);

    // Línea 2 (según tu descripción)
    const line2Ref = ref(database, 'lectura_actual');
    const unsubscribeLine2 = onValue(line2Ref, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        updateLineData('line2', data, 'VS1', 'VS2', 'VS3', 'IS1', 'IS2', 'IS3', 'PiS', 'QiS', 'SiS', 'FPS', 'FrS');
      }
    });
    unsubscribeFunctions.push(unsubscribeLine2);

    // Líneas 3-5 (ajusta las rutas según tu estructura real)
    const line3Ref = ref(database, 'lectura_actual');
    const unsubscribeLine3 = onValue(line3Ref, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        updateLineData('line3', data, 'VT1', 'VT2', 'VT3', 'IT1', 'IT2', 'IT3', 'PiT', 'QiT', 'SiS', 'FPT', 'FrT');
      }
    });
    unsubscribeFunctions.push(unsubscribeLine3);

    const line4Ref = ref(database, 'lectura_actual');
    const unsubscribeLine4 = onValue(line4Ref, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        updateLineData('line4', data, 'VC1', 'VC2', 'VC3', 'IC1', 'IC2', 'IC3', 'PiC', 'QiC', 'SiS', 'FPC', 'FrC');
      }
    });
    unsubscribeFunctions.push(unsubscribeLine4);

    const line5Ref = ref(database, 'lectura_actual');
    const unsubscribeLine5 = onValue(line5Ref, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        updateLineData('line5', data, 'VQ1', 'VQ2', 'VQ3', 'IQ1', 'IQ2', 'IQ3', 'PiQ', 'QiQ', 'SiQ', 'FPQ', 'FrQ');
      }
    });
    unsubscribeFunctions.push(unsubscribeLine5);

    return () => {
      unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
    };
  }, []);


  // Función para actualizar los datos de una línea específica
  
  
    const updateLineData = (
      lineId: string,
      data: any,
      voltageKey1: string,
      voltageKey2: string,
      voltageKey3: string,
      currentKey1: string,
      currentKey2: string,
      currentKey3: string,
      activePowerKey: string,
      reactivePowerKey: string,
      apparentPowerKey: string,
      powerFactorKey: string,
      frequencyKey: string
    ) => {
      const now = new Date();
      const currentTime = now.getTime();
      const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
      const lastStoredTime = lastStoredTimeRef.current[lineId] || 0;
      const fiveMinutes = 5 * 60 * 1000;
    
      const shouldStoreHistory = (currentTime - lastStoredTime) >= fiveMinutes;
    
      if (shouldStoreHistory) {
        lastStoredTimeRef.current[lineId] = currentTime;
      }
    
      setProductionLines(prev => {
        const lineData = prev[lineId];
    
        return {
          ...prev,
          [lineId]: {
            ...lineData,
            voltageL12: data[voltageKey1] || 0,
            voltageL23: data[voltageKey2] || 0,
            voltageL31: data[voltageKey3] || 0,
            currentL1: data[currentKey1] || 0,
            currentL2: data[currentKey2] || 0,
            currentL3: data[currentKey3] || 0,
            activePower: data[activePowerKey] || 0,
            reactivePower: data[reactivePowerKey] || 0,
            apparentPower: data[apparentPowerKey] || 0,
            powerFactor: data[powerFactorKey] || 0,
            frequency: data[frequencyKey] || 0,
            voltageHistory: shouldStoreHistory
              ? [...lineData.voltageHistory.slice(-17), { time: timeString, value: data[voltageKey1] || 0 }]
              : lineData.voltageHistory,
            currentHistory: shouldStoreHistory
              ? [...lineData.currentHistory.slice(-17), { time: timeString, value: data[currentKey1] || 0 }]
              : lineData.currentHistory,
            powerActiveHistory: shouldStoreHistory
              ? [...lineData.powerActiveHistory.slice(-17), { time: timeString, value: data[activePowerKey] || 0 }]
              : lineData.powerActiveHistory,
            powerReactiveHistory: shouldStoreHistory
              ? [...lineData.powerReactiveHistory.slice(-17), { time: timeString, value: data[reactivePowerKey] || 0 }]
              : lineData.powerReactiveHistory,
            powerApparentHistory: shouldStoreHistory
              ? [...lineData.powerApparentHistory.slice(-17), { time: timeString, value: data[apparentPowerKey] || 0 }]
              : lineData.powerApparentHistory,
            frequencyHistory: shouldStoreHistory
              ? [...lineData.frequencyHistory.slice(-17), { time: timeString, value: data[frequencyKey] || 0 }]
              : lineData.frequencyHistory,
            powerFactorHistory: shouldStoreHistory
              ? [...lineData.powerFactorHistory.slice(-17), { time: timeString, value: data[powerFactorKey] || 0 }]
              : lineData.powerFactorHistory
          }
        };
      });
    };
    

  // Función para obtener datos del historial
  const getHistoryData = (lineId: string, param: string | null) => {
    const line = productionLines[lineId];
    if (!line || !param) return [];
    switch (param) {
      case 'Voltaje L12':
      case 'Voltaje L23':
      case 'Voltaje L31':
        return line.firebaseVoltageHistory;
      case 'Corriente L1':
      case 'Corriente L2':
      case 'Corriente L3':
        return line.firebaseCurrentHistory;
      case 'Potencia Activa':
        return line.firebasePowerActiveHistory;
      case 'Potencia Reactiva':
        return line.firebasePowerReactiveHistory;
      case 'Potencia Aparente':
        return line.powerApparentHistory; // si quieres también separar este, agrégalo
      case 'Factor de Potencia':
        return line.firebasePowerFactorHistory;
      case 'Frecuencia':
        return line.firebaseFrequencyHistory;
      default:
        return [];
    }
  };
  

  // Función para renderizar mini gráfico
  const renderMiniChart = (data: { time: string, value: number }[], color: string) => {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke={color} 
            strokeWidth={2} 
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  // Obtener la línea activa actual
  const currentLine = productionLines[activeLine];
  const getAlertaColor = (mensaje: string): string => {
    const texto = mensaje.toLowerCase();
    if (texto.includes('critico')) return '#D9534F';     // rojo claro
    if (texto.includes('advertencia')) return '#ffd966'; // amarillo
    if (texto.includes('optima')) return '#e5e5e5';      // verde
    return '#28a745'; // si no coincide, se considera "óptimo"
  };
  
  const getAlertaIcono = (mensaje: string): string => {
    const texto = mensaje.toLowerCase();
    if (texto.includes('critico')) return '🔴';
    if (texto.includes('advertencia')) return '🟡';
    if (texto.includes('optima')) return '🟢';
    return '⚠️';
  };
  
  return (
    <AppContainer>
      <Header>MONITOREO DE PARÁMETROS</Header>
      
      {/* Pestañas de líneas de producción mejoradas */}
      <TabsContainer>
        <TabScrollContainer ref={tabsRef}>
          {Object.values(productionLines).map(line => (
            <Tab 
              key={line.id}
              active={activeLine === line.id}
              onClick={() => {
                setActiveLine(line.id);
                // Scroll suave para centrar la pestaña seleccionada
                setTimeout(() => {
                  const tabElement = document.getElementById(`tab-${line.id}`);
                  tabElement?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }, 100);
              }}
              id={`tab-${line.id}`}
            >
              {line.name}
            </Tab>
          ))}
        </TabScrollContainer>
      </TabsContainer>
      
      {/* Mostrar solo los datos de la línea activa */}
      {currentLine && (
        <>
 {/* Bloque de alerta */}
{alertasPorLinea[activeLine] && (
  <div style={{
    backgroundColor: getAlertaColor(alertasPorLinea[activeLine].mensaje),
    color: '#000000',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1rem',
    fontWeight: 'bold',
    boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem'
  }}>
    {/* Texto e icono de alerta */}
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <span style={{ fontSize: '1.5rem' }}>{getAlertaIcono(alertasPorLinea[activeLine].mensaje)}</span>
      <span>Alerta: {alertasPorLinea[activeLine].mensaje}</span>
    </div>

{/* Mostrar botón solo si es crítico y no ha sido confirmado */}
{/critico/i.test(alertasPorLinea[activeLine].mensaje.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) && !alertaConfirmada && (
  <button
    onClick={() => setAlertaConfirmada(true)}
    style={{
      backgroundColor: '#dc3545',
      color: '#fff',
      border: 'none',
      padding: '0.5rem 1rem',
      borderRadius: '6px',
      fontWeight: 'bold',
      cursor: 'pointer',
      alignSelf: 'flex-start'
    }}
  >
    Confirmar recepción de alerta
  </button>
)}

  </div>
)}

{/* Botón para historial de alertas (separado) */}
{alertasPorLinea[activeLine] && (
  <div style={{ textAlign: 'right', marginBottom: '2rem' }}>
    <button
      onClick={() => setShowHistorial(true)}
      style={{
        backgroundColor: '#20c997',
        color: '#fff',
        border: 'none',
        padding: '0.5rem 1rem',
        borderRadius: '6px',
        fontWeight: 'bold',
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
      }}
    >
      Ver Historial de Alertas
    </button>
  </div>
)}


          {/* Voltajes Línea-Línea */}
          <Section>
            <SectionTitle>Voltajes Línea-Línea (V L-L)</SectionTitle>
            <ParameterGrid>
              <ParameterCard 
                titulo="L12"
                valor={currentLine.voltageL12}
                unidad="V"
                colorFondo="#6c757d"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Voltaje L12');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.voltageHistory, "#6c757d")}
              />
              <ParameterCard 
                titulo="L23"
                valor={currentLine.voltageL23}
                unidad="V"
                colorFondo="#6c757d"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Voltaje L23');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.voltageHistory, "#6c757d")}
              />
              <ParameterCard 
                titulo="L31"
                valor={currentLine.voltageL31}
                unidad="V"
                colorFondo="#6c757d"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Voltaje L31');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.voltageHistory, "#6c757d")}
              />
            </ParameterGrid>
          </Section>

          {/* Corrientes */}
          <Section>
            <SectionTitle>Corrientes (I)</SectionTitle>
            <ParameterGrid>
              <ParameterCard 
                titulo="L1"
                valor={currentLine.currentL1}
                unidad="A"
                colorFondo="#adb5bd"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Corriente L1');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.currentHistory, "#adb5bd")}
              />
              <ParameterCard 
                titulo="L2"
                valor={currentLine.currentL2}
                unidad="A"
                colorFondo="#adb5bd"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Corriente L2');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.currentHistory, "#adb5bd")}
              />
              <ParameterCard 
                titulo="L3"
                valor={currentLine.currentL3}
                unidad="A"
                colorFondo="#adb5bd"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Corriente L3');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.currentHistory, "#adb5bd")}
              />
            </ParameterGrid>
          </Section>

          {/* Potencias y parámetros */}
          <Section>
            <SectionTitle>Potencias y Parámetros</SectionTitle>
            <ParameterGrid>
              <ParameterCard 
                titulo="Potencia Activa"
                valor={currentLine.activePower}
                unidad="W"
                colorFondo="#495057"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Potencia Activa');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.powerActiveHistory, "#adb5bd")}
              />
            
                  <ParameterCard 
                titulo="Potencia Reactiva"
                valor={currentLine.reactivePower}
                unidad="VAR"
                colorFondo="#ffb703"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Potencia Reactiva');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.powerReactiveHistory, "#adb5bd")}
              />
              <ParameterCard 
                titulo="Factor de Potencia"
                valor={currentLine.powerFactor}
                unidad=""
                colorFondo="#20c997"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Factor de Potencia');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.powerFactorHistory, "#adb5bd")}
              />
              <ParameterCard 
                titulo="Frecuencia"
                valor={currentLine.frequency}
                unidad="Hz"
                colorFondo="#343a40"
                formato={(v) => v.toFixed(2)}
                onCardClick={() => {
                  setSelectedParameter('Frecuencia');
                  setSelectedLineForModal(activeLine);
                  setShowModal(true);
                }}
                renderMiniChart={() => renderMiniChart(currentLine.frequencyHistory, "#adb5bd")}
              />
            </ParameterGrid>
          </Section>
        </>
      )}

      {/* Modal de gráficos */}
      {showModal && selectedParameter && (
        <ModalOverlay>
          <ModalContent>
            <CloseButton onClick={() => setShowModal(false)}>X</CloseButton>
            <h2 style={{ color: '#ffffff', marginBottom: '1.5rem' }}>
              Tendencia de {selectedParameter} - {productionLines[selectedLineForModal]?.name}
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={getHistoryData(selectedLineForModal, selectedParameter)}>
                <CartesianGrid stroke="#4a4f54" strokeDasharray="3 3" />
                <XAxis 
  dataKey="time" 
  stroke="#ced4da"
  angle={-0}
  textAnchor="end"
  label={{ value: 'Hora', position: 'insideBottomRight', offset: -5, fill: '#ffffff' }}
/>


                  <YAxis 
                    stroke="#ced4da"
                    label={{ value: 'Valor', angle: -90, position: 'insideLeft', fill: '#ffffff' }}
                  />

                <Tooltip
                  labelFormatter={(value) => `Hora: ${value}`}
                  formatter={(val) => [`${val}`, 'Valor']}
                  contentStyle={{
                    backgroundColor: '#2d3436',
                    borderColor: '#4a4f54',
                    color: '#ffffff'
                  }}
                />

                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#2ecc71" 
                  strokeWidth={2}
                  activeDot={{ r: 8 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </ModalContent>
        </ModalOverlay>
      )}
      {/* Modal de historial */}
{showHistorial && (
  <ModalOverlay>
    <ModalContent>
      <CloseButton onClick={() => setShowHistorial(false)}>X</CloseButton>
      <h2 style={{ color: '#ffffff', marginBottom: '1rem' }}>
        Historial de Alertas – {productionLines[activeLine]?.name}
      </h2>
      <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          color: '#fff',
          backgroundColor: '#6c757d'
        }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #4a4f54' }}>
              <th style={{ padding: '0.5rem', textAlign: 'left' }}>Prioridad</th>
              <th style={{ padding: '0.5rem', textAlign: 'left' }}>Mensaje</th>
              <th style={{ padding: '0.5rem', textAlign: 'left' }}>Hora</th>
            </tr>
          </thead>
          <tbody>
            {(historialAlertas[mapeoLineas[activeLine]] || []).map((alerta, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #444' }}>
                <td style={{ padding: '0.5rem' }}>{0 + index}</td>
                <td style={{ padding: '0.5rem' }}>{alerta.mensaje}</td>
                <td style={{ padding: '0.5rem' }}>{alerta.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ModalContent>
  </ModalOverlay>
)}

    </AppContainer>
  );
};

export default App;