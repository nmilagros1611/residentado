import React, { useState, useMemo } from 'react';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  XCircle, 
  Plane, 
  Calendar, 
  Search, 
  X,
  User,
  LayoutDashboard,
  FileText,
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckSquare,
  AlertTriangle,
  Filter,
  ShieldCheck,
  MapPin,
  BookOpen,
  Activity,
  Award,
  Download
} from 'lucide-react';

// --- CONFIGURACIÓN DE ESTADOS ---
const STATUS_CONFIG = {
  CALIFICADO: { label: 'Calificado', color: 'bg-green-100 text-green-800 border-green-200', icon: <CheckCircle size={14} />, hex: '#dcfce7' },
  SUBSANADA: { label: 'Subsanada', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: <CheckCircle size={14} />, hex: '#d1fae5' },
  PENDIENTE: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: <Clock size={14} />, hex: '#fef9c3' },
  NO_CONFIGURADO: { label: 'No Configurado', color: 'bg-gray-800 text-white border-gray-600', icon: <AlertCircle size={14} />, hex: '#1f2937' },
  LICENCIA: { label: 'Licencia', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: <Calendar size={14} />, hex: '#f3e8ff' },
  VACACIONES: { label: 'Vacaciones', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: <Plane size={14} />, hex: '#dbeafe' },
  DESAPROBADO: { label: 'Desaprobado', color: 'bg-red-600 text-white border-red-700', icon: <XCircle size={14} />, hex: '#dc2626' },
  NO_MATRICULADO: { label: 'No matriculado', color: 'bg-slate-100 text-slate-800 border-slate-200', icon: <AlertCircle size={14} />, hex: '#e5e7eb' },
};

// --- CONFIGURACIÓN DE ESTADOS DEL ACTA ---
const ACTA_STATUS = {
  INCOMPLETO: {
    label: 'Incompleto',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: <AlertTriangle size={14} />,
  },
  LISTO_PRELIMINAR: {
    label: 'Listo para Acta Preliminar',
    color: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: <FileText size={14} />,
  },
  LISTO_FINAL: {
    label: 'Listo para Acta Final',
    color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: <ShieldCheck size={14} />,
  },
  PRELIMINAR_GENERADA: {
    label: 'Acta Preliminar Generada',
    color: 'bg-blue-50 text-blue-800 border-blue-200',
    icon: <CheckCircle size={14} />,
  },
  FINAL_GENERADA: {
    label: 'Acta Final Generada',
    color: 'bg-purple-50 text-purple-800 border-purple-200',
    icon: <CheckCircle size={14} />,
  },
  NO_MATRICULADO: {
    label: 'No matriculado',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: <Lock size={14} />,
  },
};


const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic', 'Ene', 'Feb'];

// --- DATOS DE EJEMPLO ACTUALIZADOS ---
const mockResidents = [
  // CASO 1: ALUMNO "PERFECTO" + NO MATRICULADO
  {
    id: 1, 
    name: 'Alvarado Ruiz, Maria', 
    year: 'R1', 
    program: 'Pediatría', 
    sede: 'Hospital Central',
    section: 'Pediatría',
    startMonthIndex: 6,
    months: [
      { 
        status: 'CALIFICADO', rotation: 'Emergencia', rotationSede: 'Hospital Central', doc: 'Dr. Perez', grade: 18,
        grades: { knowledge: 18, skills: 19, attitudes: 17 }
      },
      { 
        status: 'CALIFICADO', rotation: 'Emergencia', rotationSede: 'Hospital Central', doc: 'Dr. Perez', grade: 19,
        grades: { knowledge: 19, skills: 20, attitudes: 18 }
      },
      { 
        status: 'CALIFICADO', rotation: 'UCI Ped.', rotationSede: 'Instituto Niño', doc: 'Dra. Gomez', grade: 17,
        grades: { knowledge: 16, skills: 18, attitudes: 17 }
      },
      { status: 'VACACIONES', rotation: '-', rotationSede: '-', doc: '-', grade: null },
      { 
        status: 'CALIFICADO', rotation: '-', rotationSede: '-', doc: 'Dr. Jimenez', grade: null
      },
      { 
        status: 'CALIFICADO', rotation: 'Neonatos', rotationSede: 'Hospital Central', doc: 'Dr. Chang', grade: 19,
        grades: { knowledge: 19, skills: 19, attitudes: 19 }
      },
    ]
  },
  // CASO 2: ALUMNO CON PENDIENTES
  {
    id: 2, 
    name: 'Benitez Lopez, Juan', 
    year: 'R2', 
    program: 'Pediatría', 
    sede: 'Hospital Central',
    section: 'Pediatría',
    startMonthIndex: 6,
    months: [
      { 
        status: 'CALIFICADO', rotation: 'Cardio', rotationSede: 'Hospital Central', doc: 'Dr. House', grade: 15,
        grades: { knowledge: 14, skills: 16, attitudes: 15 }
      },
      { status: 'NO_CONFIGURADO', rotation: '-', rotationSede: '-', doc: '-', grade: null },
      { 
        status: 'PENDIENTE', rotation: 'Neumo', rotationSede: 'Hospital Norte', doc: 'Dra. Cuddy', grade: null,
        grades: { knowledge: null, skills: null, attitudes: null } 
      },
      { 
        status: 'PENDIENTE', rotation: 'Neumo', rotationSede: 'Hospital Norte', doc: 'Dra. Cuddy', grade: null,
        grades: { knowledge: null, skills: null, attitudes: null }
      },
      { 
        status: 'CALIFICADO', rotation: 'Infecto', rotationSede: 'Hospital Central', doc: 'Dr. Chase', grade: 14,
        grades: { knowledge: 13, skills: 15, attitudes: 14 }
      },
      { 
        status: 'PENDIENTE', rotation: '-', rotationSede: '-', doc: 'Dr. Romero', grade: 15,
        grades: { knowledge: 13, skills: 15, attitudes: 14 }
      },
    ]
  },
  // CASO 3: ALUMNO CON DESAPROBADO
  {
    id: 3, 
    name: 'Castillo Flores, Ana', 
    year: 'R1', 
    program: 'Medicina Intensiva', 
    sede: 'Hospital Central',
    section: 'Medicina',
    startMonthIndex: 6,
    months: [
      { 
        status: 'CALIFICADO', rotation: 'Consultorio', rotationSede: 'Hospital Central', doc: 'Dra. Paz', grade: 17,
        grades: { knowledge: 17, skills: 17, attitudes: 17 }
      },
      { 
        status: 'CALIFICADO', rotation: 'Consultorio', rotationSede: 'Hospital Central', doc: 'Dra. Paz', grade: 18,
        grades: { knowledge: 18, skills: 18, attitudes: 18 }
      },
      { status: 'LICENCIA', rotation: '-', rotationSede: '-', doc: '-', grade: null },
      { 
        status: 'DESAPROBADO', rotation: 'Sala', rotationSede: 'Hospital Central', doc: 'Dr. Solis', grade: 10,
        grades: { knowledge: 10, skills: 16, attitudes: 17 }
      },
      { 
        status: 'CALIFICADO', rotation: 'Sala', rotationSede: 'Hospital Central', doc: 'Dr. Solis', grade: 16,
        grades: { knowledge: 16, skills: 16, attitudes: 16 }
      },
      { 
        status: 'CALIFICADO', rotation: 'Sala', rotationSede: 'Hospital Central', doc: 'Dr. Solis', grade: 15,
        grades: { knowledge: 15, skills: 15, attitudes: 15 }
      },
    ]
  },
  // CASO 4: OTRO PROGRAMA
  {
    id: 4, 
    name: 'Davila Soto, Pedro', 
    year: 'R3', 
    program: 'Cardiología', 
    sede: 'Hospital Sur',
    section: 'Medicina',
    startMonthIndex: 7,
    months: [
      { 
        status: 'SUBSANADA', subsanado: true, rotation: 'Onco', rotationSede: 'INEN', doc: 'Dr. Wilson', grade: 16,
        grades: { knowledge: 16, skills: 16, attitudes: 16 }
      },
      { 
        status: 'CALIFICADO', rotation: 'Onco', rotationSede: 'INEN', doc: 'Dr. Wilson', grade: 17,
        grades: { knowledge: 17, skills: 17, attitudes: 17 }
      },
      { 
        status: 'CALIFICADO', rotation: 'Recup.', rotationSede: 'Hospital Sur', doc: 'Dr. Wilson', grade: 15,
        grades: { knowledge: 15, skills: 15, attitudes: 15 }
      },
      { 
        status: 'CALIFICADO', rotation: 'Hemato', rotationSede: 'Hospital Sur', doc: 'Dra. Grey', grade: 16,
        grades: { knowledge: 16, skills: 16, attitudes: 16 }
      },
      { 
        status: 'CALIFICADO', rotation: 'Hemato', rotationSede: 'Hospital Sur', doc: 'Dra. Grey', grade: 15,
        grades: { knowledge: 13, skills: 15, attitudes: 15 },
        subsanado: true
      },
      { 
        status: 'CALIFICADO', rotation: 'Inv.', rotationSede: 'Hospital Sur', doc: 'Dr. Shep', grade: 18,
        grades: { knowledge: 18, skills: 18, attitudes: 18 }
      },
    ]
  },

// EJEMPLO 5 — RESIDENTE COMPLETAMENTE NO MATRICULADO
{
  id: 5,
  name: "Fernández Ramos, Lucia",
  year: "R1",
  program: "Pediatría",
  sede: "Hospital Central",
  section: "Pediatría",
  startMonthIndex: 6,
  months: [
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null }
  ]
},

// EJEMPLO 6 — OTRO RESIDENTE NO MATRICULADO
{
  id: 6,
  name: "Gutiérrez Prado, Marcos",
  year: "R2",
  program: "Medicina Interna",
  sede: "Hospital Sur",
  section: "Medicina",
  startMonthIndex: 6,
  months: [
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null },
    { status: "NO_MATRICULADO", rotation: "-", rotationSede: "-", doc: "-", grade: null }
  ]
},



  

// --- EJEMPLOS PARA PERIODOS ANTERIORES (REGULARIZACIÓN) ---
{
  id: 10,
  name: 'Gómez Rojas, Carla',
  year: 'R2',
  program: 'Pediatría',
  sede: 'Hospital Central',
  section: 'Pediatría',
  period: '2024-II',
  startMonthIndex: 6,
  months: [
    { status: 'DESAPROBADO', rotation: 'Emergencia', rotationSede: 'Hospital Central', doc: 'Dra. Mena', grade: 10, grades: { knowledge: 10, skills: 14, attitudes: 15 } },
    { status: 'CALIFICADO', rotation: 'UCI', rotationSede: 'Hospital Central', doc: 'Dr. Perez', grade: 16, grades: { knowledge: 16, skills: 16, attitudes: 16 } },
    { status: 'CALIFICADO', rotation: 'Neonatos', rotationSede: 'Hospital Central', doc: 'Dr. Chang', grade: 17, grades: { knowledge: 17, skills: 17, attitudes: 17 } },
    { status: 'CALIFICADO', rotation: 'Consulta', rotationSede: 'Hospital Central', doc: 'Dra. Diaz', grade: 15, grades: { knowledge: 15, skills: 15, attitudes: 15 } },
    { status: 'CALIFICADO', rotation: 'Sala', rotationSede: 'Hospital Central', doc: 'Dr. Ruiz', grade: 16, grades: { knowledge: 16, skills: 16, attitudes: 16 } },
    { status: 'CALIFICADO', rotation: 'Imagen', rotationSede: 'Hospital Central', doc: 'Dr. Soto', grade: 16, grades: { knowledge: 16, skills: 16, attitudes: 16 } },
  ],
},
{
  id: 11,
  name: 'Vargas Peña, Luis',
  year: 'R1',
  program: 'Pediatría',
  sede: 'Sede Sur',
  section: 'Pediatría',
  period: '2024-II',
  startMonthIndex: 6,
  months: [
    { status: 'LICENCIA', rotation: 'Emergencia', rotationSede: 'Sede Sur', doc: 'Dr. Perez', grade: null },
    { status: 'CALIFICADO', rotation: 'UCI', rotationSede: 'Sede Sur', doc: 'Dr. Perez', grade: 16, grades: { knowledge: 16, skills: 16, attitudes: 16 } },
    { status: 'CALIFICADO', rotation: 'Neonatos', rotationSede: 'Sede Sur', doc: 'Dr. Chang', grade: 17, grades: { knowledge: 17, skills: 17, attitudes: 17 } },
    { status: 'CALIFICADO', rotation: 'Consulta', rotationSede: 'Sede Sur', doc: 'Dra. Diaz', grade: 15, grades: { knowledge: 15, skills: 15, attitudes: 15 } },
    { status: 'CALIFICADO', rotation: 'Sala', rotationSede: 'Sede Sur', doc: 'Dr. Ruiz', grade: 16, grades: { knowledge: 16, skills: 16, attitudes: 16 } },
    { status: 'CALIFICADO', rotation: 'Imagen', rotationSede: 'Sede Sur', doc: 'Dr. Soto', grade: 16, grades: { knowledge: 16, skills: 16, attitudes: 16 } },
  ],
},

];

const KPICard = ({ title, count, color, icon, subtitle, onClick, isActive }) => (
  <button 
    onClick={onClick}
    className={`w-full text-left p-4 rounded-lg shadow-sm border transition-all duration-200 flex items-center justify-between
      ${isActive ? 'ring-2 ring-blue-500 bg-blue-50 border-blue-200' : 'bg-white border-gray-200 hover:bg-gray-50'}
    `}
  >
    <div>
      <p className="text-xs text-gray-500 font-bold mb-1 uppercase tracking-wide">{title}</p>
      <p className={`text-2xl font-bold ${color}`}>{count}</p>
      {subtitle && <p className="text-[10px] text-gray-400 mt-1">{subtitle}</p>}
    </div>
    <div className={`p-2 rounded-full opacity-20 ${color.replace('text-', 'bg-')}`}>
      {icon}
    </div>
  </button>
);

// --- BARRA DE 2 PASOS ---
const ProcessStepper = ({ currentStep }) => {
  const steps = [
    { id: 1, label: 'Paso 1: Seguimiento de Notas' },
    { id: 2, label: 'Paso 2: Generación de Actas' }
  ];

  return (
    <div className="w-full bg-white border-b border-gray-200 py-4 px-6 mb-2">
      <div className="flex items-center justify-center max-w-3xl mx-auto">
        {steps.map((step, index) => {
          let status = 'locked'; 
          if (step.id < currentStep) status = 'completed';
          if (step.id === currentStep) status = 'current';
          
          return (
            <div key={step.id} className="flex items-center flex-1 last:flex-none">
              <div className={`flex items-center gap-3 ${index !== steps.length - 1 ? 'flex-1' : ''}`}>
                <div className={`
                  flex items-center justify-center w-10 h-10 rounded-full text-sm font-bold border-2 transition-all shadow-sm
                  ${status === 'completed' ? 'bg-green-100 text-green-700 border-green-500' : ''}
                  ${status === 'current' ? 'bg-blue-600 text-white border-blue-600 ring-4 ring-blue-50' : ''}
                  ${status === 'locked' ? 'bg-gray-100 text-gray-400 border-gray-200' : ''}
                `}>
                  {status === 'completed' ? <CheckCircle size={20} /> : step.id}
                </div>
                <div className="flex flex-col">
                  <span className={`text-sm font-bold whitespace-nowrap
                    ${status === 'completed' ? 'text-green-700' : ''}
                    ${status === 'current' ? 'text-blue-800' : ''}
                    ${status === 'locked' ? 'text-gray-400' : ''}
                  `}>
                    {step.label}
                  </span>
                  {status === 'current' && <span className="text-[10px] text-blue-600 font-medium">En progreso</span>}
                  {status === 'completed' && <span className="text-[10px] text-green-600 font-medium">Completado</span>}
                </div>
                
                {index !== steps.length - 1 && (
                  <div className={`h-1 flex-1 mx-4 rounded-full ${status === 'completed' ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
const App = () => {
  const [activeView, setActiveView] = useState('tracking'); // 'tracking' | 'actas'
  const [selectedCell, setSelectedCell] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filtros (incluye nueva sección y año expuesto)
  const [filters, setFilters] = useState({ section: 'Todas', program: 'Todos', sede: 'Todas', year: 'Todos' });
  const [filterStatus, setFilterStatus] = useState('ALL'); 

  // Periodo académico vigente (vista principal)
  const [selectedPeriod, setSelectedPeriod] = useState("20252");

  // Actas por residente
  const [generatedPrelimActs, setGeneratedPrelimActs] = useState({}); // { [residentId]: actNumber }
  const [generatedFinalActs, setGeneratedFinalActs] = useState({});   // { [residentId]: actNumber }
  const [selectedResidentsForActa, setSelectedResidentsForActa] = useState({}); // { [residentId]: boolean }
  const [showSuccessModal, setShowSuccessModal] = useState(null); // info para modal

  // Subsanaciones (solo prototipo)
  const [subsanations, setSubsanations] = useState({}); // { "residentId-monthIndex": { sphere, type, date } }
// Subsanaciones de periodos anteriores (mock del prototipo)
const [showPreviousSubsModal, setShowPreviousSubsModal] = useState(false);

// Estados del modal (wizard simple)
const [previousSubsWizardStep, setPreviousSubsWizardStep] = useState('list'); // 'list' | 'form'
const [selectedPreviousSub, setSelectedPreviousSub] = useState(null);
const [previousSubsRegistry, setPreviousSubsRegistry] = useState({});
const [prevFormError, setPrevFormError] = useState('');
const [prevSaveMessage, setPrevSaveMessage] = useState('');

// Campos del form de subsanación previa
const [prevSphere, setPrevSphere] = useState('Conocimientos');
const [prevDocType, setPrevDocType] = useState('Examen');
const [prevLimitLabel, setPrevLimitLabel] = useState('Hasta 30 días desde la notificación');
const [prevFile, setPrevFile] = useState(null);
const [prevComment, setPrevComment] = useState('');

React.useEffect(() => {
  if (prevSphere === 'Conocimientos') setPrevLimitLabel('Hasta 30 días desde la notificación');
  else if (prevSphere === 'Actitudes') setPrevLimitLabel('Hasta 60 días desde la notificación');
  else setPrevLimitLabel('Hasta 30 días desde la notificación');
}, [prevSphere]);

// Overrides para reflejar en Actas (periodo/observaciones por regularización previa)
const [actaOverrides, setActaOverrides] = useState({});

const previousSubs = [
  {
    id: 1,
    tipo: 'SUBSANACION',
    residentId: 10,
    resident: 'Gómez Rojas, Carla',
    period: '2024-II',
    month: 'Oct',
    sede: 'Hospital Central',
    sphere: 'Conocimientos',
  },
  {
    id: 2,
    tipo: 'RECUPERACION_LICENCIA',
    residentId: 11,
    resident: 'Vargas Peña, Luis',
    period: '2024-II',
    month: 'Sep',
    sede: 'Sede Sur',
    sphere: '3 esferas',
  },
  {
    id: 3,
    tipo: 'SUBSANACION',
    residentId: 10,
    resident: 'Gómez Rojas, Carla',
    period: '2024-II',
    month: 'Nov',
    sede: 'Hospital Central',
    sphere: 'Habilidades',
  },
];

  // Normaliza el store por celda para soportar:
  // - licencia (única)
  // - múltiples subsanaciones (una por esfera)
  const getCellRecord = (raw) => {
    // Formato nuevo
    if (raw && (raw.licencia || raw.subsanaciones)) {
      return {
        licencia: raw.licencia || null,
        subsanaciones: Array.isArray(raw.subsanaciones) ? raw.subsanaciones : [],
      };
    }

    // Formatos antiguos (compatibilidad)
    if (raw && raw.type === 'LICENCIA') {
      return { licencia: raw, subsanaciones: [] };
    }
    if (raw) {
      return { licencia: null, subsanaciones: [raw] };
    }
    return { licencia: null, subsanaciones: [] };
  };



  // --- LÓGICA DE DATOS ---
  const filteredResidents = useMemo(() => {
    return mockResidents.filter(r => {
      const matchesGroup = 
        (filters.section === 'Todas' || r.section === filters.section) &&
        (filters.program === 'Todos' || r.program === filters.program) &&
        (filters.sede === 'Todas' || r.sede === filters.sede) &&
        (filters.year === 'Todos' || r.year === filters.year);

      const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchesStatus = true;
      const hasPending = r.months.some(m => m.status === 'PENDIENTE');
      const hasNoConfig = r.months.some(m => m.status === 'NO_CONFIGURADO');
      const hasFailed = r.months.some(m => m.status === 'DESAPROBADO');
      const hasSpecial = r.months.some(m => ['LICENCIA', 'VACACIONES'].includes(m.status));
      const isReady = !hasPending && !hasNoConfig && !hasFailed;

      switch (filterStatus) {
        case 'PENDING': matchesStatus = hasPending; break;
        case 'NO_CONFIG': matchesStatus = hasNoConfig; break;
        case 'FAILED': matchesStatus = hasFailed; break;
        case 'SPECIAL': matchesStatus = hasSpecial; break;
        case 'READY': matchesStatus = isReady; break;
        default: matchesStatus = true;
      }

      return matchesGroup && matchesSearch && matchesStatus;
    });
  }, [filters, searchTerm, filterStatus]);

  const kpiStats = useMemo(() => {
    let pendingRes = 0;
    let noConfigMonths = 0;
    let specialCases = 0;
    let failedRes = 0;

    mockResidents.forEach(r => {
      if (r.months.some(m => m.status === 'PENDIENTE')) pendingRes++;
      if (r.months.some(m => m.status === 'NO_CONFIGURADO')) noConfigMonths++; 
      if (r.months.some(m => ['LICENCIA', 'VACACIONES'].includes(m.status))) specialCases++;
      if (r.months.some(m => m.status === 'DESAPROBADO')) failedRes++;
    });

    return { pendingRes, noConfigMonths, specialCases, failedRes };
  }, []);


// Lista para generación de actas por residente (incluye reflejo por regularización previa - bonus)
const actasResidents = useMemo(() => {
  return mockResidents.map(r => {
    const slice = r.months.slice(0, 6); // semestre visible
    const statuses = slice.map(m => m.status);

    const hasLicencia = statuses.includes('LICENCIA');

    // Conteo simple de desaprobaciones / licencias (para Observaciones)
    const failedCount = slice.filter(m => m.status === 'DESAPROBADO').length;
    const licenciaCount = slice.filter(m => m.status === 'LICENCIA').length;

    // Estado base (según reglas del prototipo)
    const allNoMatriculado = statuses.length > 0 && statuses.every(s => s === 'NO_MATRICULADO');
    let baseStatus = allNoMatriculado ? 'NO_MATRICULADO' : 'INCOMPLETO';

    if (!allNoMatriculado) {
      if (statuses.some(s => s === 'PENDIENTE' || s === 'NO_CONFIGURADO')) baseStatus = 'INCOMPLETO';
      else {
        const allowedFinal = new Set(['CALIFICADO', 'SUBSANADA', 'VACACIONES']);
        const allowedPrelim = new Set(['CALIFICADO', 'SUBSANADA', 'DESAPROBADO', 'LICENCIA', 'VACACIONES']);
        if (statuses.every(s => allowedFinal.has(s))) baseStatus = 'LISTO_FINAL';
        else if (statuses.every(s => allowedPrelim.has(s))) baseStatus = 'LISTO_PRELIMINAR';
      }
    }

    const ov = actaOverrides?.[r.id];
    const period = ov?.period || r.period || selectedPeriod;

    // isReady lo usamos para el conteo de pendientes en la vista de actas
    const isReady = ov?.isReady ?? (baseStatus === 'LISTO_PRELIMINAR' || baseStatus === 'LISTO_FINAL');

    return {
      ...r,
      period,
      baseStatus,
      isReady,
      failedCount,
      licenciaCount,
      __hasLicencia: hasLicencia,
      __actaUpdatedByPrev: !!ov?.updatedByPrev,
      __actaUpdatedAt: ov?.updatedAt || null,
      __actaHint: ov?.hint || null,
    };
  });
}, [actaOverrides, selectedPeriod]);


  const getResidentMonths = (startMonthIndex) => {
    return Array.from({ length: 6 }, (_, i) => MONTH_NAMES[(startMonthIndex + i) % 12]);
  };

  const handleCellClick = (resident, month, monthIndex) => {
    const monthName = MONTH_NAMES[(resident.startMonthIndex + monthIndex) % 12];
    const cellKey = `${resident.id}-${monthIndex}`;


    // En este prototipo usamos el estado "subsanations" como store general por celda:
    // - licencia (única) + nota de recuperación
    // - múltiples subsanaciones (una por esfera)
    const cellRec = getCellRecord(subsanations[cellKey]);

    const licenciaStored = cellRec.licencia;
    let subsanationsStored = cellRec.subsanaciones || [];

    // Mantendremos compatibilidad con el render existente (selectedCell.subsanation)
    // usando la última subsanación registrada (si existe).
    let subsanationInfo = subsanationsStored.length ? subsanationsStored[subsanationsStored.length - 1] : null;

    // EJEMPLO SOLO PARA EL MOCK (subsanación)
    if (month.subsanado && subsanationsStored.length === 0) {
      const mockSub = {
        sphere: "Conocimientos",
        type: "Examen de recuperación",
        limitLabel: "Ejemplo registrado",
        comment: "Subsanación ingresada como ejemplo.",
        registroFecha: "2025-01-15",
        subsanacionFecha: "2025-01-20",
        registradoPor: "María López"
      };
      subsanationsStored = [mockSub];
      subsanationInfo = mockSub;
    }

    setSelectedCell({
      ...month,
      residentId: resident.id,
      residentName: resident.name,
      residentYear: resident.year,
      residentProgram: resident.program,
      monthLabel: monthName,
      monthIndex,
      subsanations: subsanationsStored, // ← Subsanaciones registradas (si aplica)
      subsanation: subsanationInfo,   // ← Última subsanación (compatibilidad)
      licencia: licenciaStored,        // ← Licencia registrada (si aplica)
      licenciaNota: licenciaStored?.licenciaNota || null
    });
  };


  const calculateProgress = (months) => {
    const validMonths = months.filter(
      m => m.status !== 'VACACIONES' && m.status !== 'LICENCIA' && m.status !== 'NO_MATRICULADO'
    );
  
    const qualified = validMonths.filter(m => m.status === 'CALIFICADO').length;
  
    // Si todas las válidas están calificadas → 100%
    if (qualified === validMonths.length) {
      return `${qualified}/${validMonths.length} (100%)`;
    }
  
    const percent = Math.round((qualified / validMonths.length) * 100);
  
    return `${qualified}/${validMonths.length} (${percent}%)`;
  };
  

  const handleToggleResidentSelection = (residentId) => {
    setSelectedResidentsForActa(prev => ({
      ...prev,
      [residentId]: !prev[residentId]
    }));
  };

  
  const getEligibleActaResidentIds = () => {
    return actasResidents
      .filter(r => canGeneratePrelim(r) || canGenerateFinal(r))
      .map(r => r.id);
  };

  const handleToggleSelectAllEligibleActas = () => {
    const eligibleIds = getEligibleActaResidentIds();
    if (eligibleIds.length === 0) return;

    setSelectedResidentsForActa(prev => {
      const allSelected = eligibleIds.every(id => !!prev[id]);

      // Si ya están todos seleccionados, los desmarca
      if (allSelected) {
        const next = { ...prev };
        eligibleIds.forEach(id => {
          delete next[id];
        });
        return next;
      }

      // Si no, marca todos los elegibles
      const next = { ...prev };
      eligibleIds.forEach(id => {
        next[id] = true;
      });
      return next;
    });
  };

const getBaseActaStatus = (resident) => {
    const statuses = resident.months.slice(0, 6).map(m => m.status);

    const allNoMatriculado = statuses.length > 0 && statuses.every(s => s === 'NO_MATRICULADO');
    if (allNoMatriculado) return 'NO_MATRICULADO';

    // INCOMPLETO: si existe Pendiente o No Configurado
    if (statuses.some(s => s === 'PENDIENTE' || s === 'NO_CONFIGURADO')) return 'INCOMPLETO';

    // LISTO PARA FINAL: solo Calificado/Subsanada o Vacaciones
    const allowedFinal = new Set(['CALIFICADO', 'SUBSANADA', 'VACACIONES']);
    const allAllowedFinal = statuses.every(s => allowedFinal.has(s));
    if (allAllowedFinal) return 'LISTO_FINAL';

    // LISTO PARA PRELIMINAR: puede incluir Calificado/Subsanada, Desaprobado, Licencia, Vacaciones
    const allowedPrelim = new Set(['CALIFICADO', 'SUBSANADA', 'DESAPROBADO', 'LICENCIA', 'VACACIONES']);
    const allAllowedPrelim = statuses.every(s => allowedPrelim.has(s));
    if (allAllowedPrelim) return 'LISTO_PRELIMINAR';

    // Cualquier otro caso se considera incompleto
    return 'INCOMPLETO';
  };

  const getActaStatus = (resident) => {
    if (generatedFinalActs[resident.id]) return 'FINAL_GENERADA';
    if (generatedPrelimActs[resident.id]) return 'PRELIMINAR_GENERADA';

    // Si está listo para final, lo mostramos como "Listo Final"
    const base = getBaseActaStatus(resident);
    if (base === 'LISTO_FINAL') return 'LISTO_FINAL';
    return base;
  };

  const canGeneratePrelim = (resident) => {
    const base = getBaseActaStatus(resident);
    const alreadyFinal = !!generatedFinalActs[resident.id];
    const alreadyPrelim = !!generatedPrelimActs[resident.id];

    // Se permite preliminar si está listo preliminar o listo final (y aún no se generó nada)
    return !alreadyFinal && !alreadyPrelim && (base === 'LISTO_PRELIMINAR' || base === 'LISTO_FINAL');
  };

  const canGenerateFinal = (resident) => {
    const base = getBaseActaStatus(resident);
    const alreadyFinal = !!generatedFinalActs[resident.id];

    return !alreadyFinal && base === 'LISTO_FINAL';
  };

  const handleGenerateActasSeleccionadas = () => {
    const selectedIds = Object.entries(selectedResidentsForActa)
      .filter(([_, checked]) => checked)
      .map(([id]) => Number(id));

    if (selectedIds.length === 0) return;

    const updatedPrelim = { ...generatedPrelimActs };
    const updatedFinal = { ...generatedFinalActs };
    const generatedFor = [];

    selectedIds.forEach(id => {
      const resident = actasResidents.find(r => r.id === id);
      if (!resident) return;

      // Botón único: genera Acta Final si corresponde, caso contrario genera Acta Preliminar
      if (canGenerateFinal(resident)) {
        if (!updatedFinal[id]) {
          const newActNumber = `FIN-${id}-${Math.floor(Math.random() * 900 + 100)}`;
          updatedFinal[id] = newActNumber;
          generatedFor.push({ id, name: resident.name, actNumber: newActNumber, tipo: 'Acta Final' });
        }
        return;
      }

      if (canGeneratePrelim(resident)) {
        if (!updatedPrelim[id]) {
          const newActNumber = `PRE-${id}-${Math.floor(Math.random() * 900 + 100)}`;
          updatedPrelim[id] = newActNumber;
          generatedFor.push({ id, name: resident.name, actNumber: newActNumber, tipo: 'Acta Preliminar' });
        }
      }
    });

    setGeneratedPrelimActs(updatedPrelim);
    setGeneratedFinalActs(updatedFinal);

    if (generatedFor.length > 0) {
      setShowSuccessModal({
        total: generatedFor.length,
        detail: generatedFor
      });
    }
  };

  const globalReady = kpiStats.pendingRes === 0 && kpiStats.noConfigMonths === 0;

  // Contador simple: actas listas por generar (preliminar o final) según el estado calculado.
  // No separa prelim/final; el detalle se ve en la tabla.
  const pendingActasCount = useMemo(() => {
    return actasResidents.filter(r => {
      const st = getActaStatus(r);
      return st === 'LISTO_PRELIMINAR' || st === 'LISTO_FINAL';
    }).length;
  }, [actasResidents, generatedPrelimActs, generatedFinalActs]);

  const handleRegistrarSubsanacion = (data) => {
    if (!selectedCell) return;
    const key = `${selectedCell.residentId}-${selectedCell.monthIndex}`;

    setSubsanations(prev => {
      const rec = getCellRecord(prev[key]);
      const nextSubs = Array.isArray(rec.subsanaciones) ? [...rec.subsanaciones] : [];

      // Permitir múltiples subsanaciones: una por esfera.
      // Si ya existe una subsanación de esa esfera, se actualiza (no se duplica).
      const idx = nextSubs.findIndex(s => s?.sphere === data?.sphere);
      if (idx >= 0) nextSubs[idx] = { ...nextSubs[idx], ...data };
      else nextSubs.push(data);

      return {
        ...prev,
        [key]: { ...rec, subsanaciones: nextSubs }
      };
    });

    setSelectedCell(prev => {
      if (!prev) return prev;
      const current = Array.isArray(prev.subsanations) ? [...prev.subsanations] : [];
      const idx = current.findIndex(s => s?.sphere === data?.sphere);
      if (idx >= 0) current[idx] = { ...current[idx], ...data };
      else current.push(data);

      return {
        ...prev,
        subsanations: current,
        subsanation: data, // última registrada
      };
    });
  };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 pb-20">
      <div className="w-full h-[3px] bg-[#C8102E]" />

     {/* HEADER */}
     <header className="bg-white px-6 py-3 sticky top-0 z-30 shadow-sm border-b border-gray-100">

  <div className="flex justify-between items-center mb-2">

    {/* COLUMNA IZQUIERDA */}
    <div className="flex items-center gap-3">
      <div className="bg-blue-800 text-white p-2 rounded-md shadow-sm">
        <LayoutDashboard size={20} />
      </div>

      <div>
      <h1 className="text-2xl font-bold text-gray-900 leading-tight">

          Gestión de Notas Residentado | Dpto. Académico de Clínicas Médicas
        </h1>

        <div className="flex items-center gap-1">
  <span className="text-[10px] text-gray-500 font-bold tracking-wider uppercase">
    Periodo académico:
  </span>

  <select
    className="text-[10px] text-gray-600 font-bold tracking-wider uppercase border border-gray-300 rounded-md px-2 py-1 bg-white"
    value={selectedPeriod}
    onChange={(e) => setSelectedPeriod(e.target.value)}
  >
    <option value="20252">20252</option>
    <option value="20251">20251</option>
    <option value="20242">20242</option>
    <option value="20241">20241</option>
  </select>
</div>


      </div>
    </div>

    {/* COLUMNA DERECHA */}
    <div className="flex items-center gap-4">

      {/* 🔔 ALERTA: SUBSANACIONES DE PERIODOS ANTERIORES */}
      {previousSubs.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-md px-3 py-2 flex items-center gap-2 shadow-sm">

          <AlertTriangle size={16} className="text-amber-600" />

          <div className="flex flex-col text-right leading-tight">
            <span className="text-[11px] font-semibold">
              Regularizaciones period. anteriores: {previousSubs.length}
            </span>

            <button
              onClick={() => setShowPreviousSubsModal(true)}
              className="mt-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-semibold px-2 py-1 rounded-md transition-all"
            >
              Ver
            </button>
          </div>
        </div>
      )}

      {/* USUARIO */}
      <div className="text-right hidden sm:block">
        <p className="text-xs font-bold text-gray-700">Maria Gonzales</p>
        <p className="text-[10px] text-gray-400">Asistente</p>
      </div>

      <div className="h-8 w-8 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center border border-blue-100">
        <User size={16} />
      </div>

    </div>
  </div>

  {/* BARRA DE 2 PASOS */}
  <div className="-mx-6">
    <ProcessStepper currentStep={activeView === 'tracking' ? 1 : 2} />
  </div>
</header>


      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* --- VISTA: PASO 1 - SEGUIMIENTO --- */}
        {activeView === 'tracking' && (
          <div className="animate-fade-in space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-blue-900 flex items-center gap-2">
                  <Clock className="text-blue-600" size={20} />
                  Paso 1: Seguimiento de Notas
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Verifica de que todos los residentes tengan sus notas completas antes de generar las actas.
                </p>
              </div>

              <button
                onClick={() => setActiveView('actas')}
                className={`relative flex items-center gap-2 px-6 py-3 rounded-md font-bold text-sm shadow-md transition-all
                  ${globalReady 
                    ? 'bg-green-600 hover:bg-green-700 text-white transform hover:scale-105' 
                    : 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-50'}
                `}
              >
                {globalReady ? 'Todo listo: Ir a Actas' : 'Ir a Generación de Actas'}
                <ArrowRight size={18} />
              
                {pendingActasCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-[11px] font-bold flex items-center justify-center shadow">
                    {pendingActasCount}
                  </span>
                )}
</button>
            </div>

            {/* KPI SUPERIORES ACCIONABLES */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <KPICard 
                title="Pendientes de envío" 
                count={kpiStats.pendingRes} 
                color="text-yellow-600" 
                icon={<Clock size={20} />} 
                subtitle="Residentes por completar"
                isActive={filterStatus === 'PENDING'}
                onClick={() => setFilterStatus(filterStatus === 'PENDING' ? 'ALL' : 'PENDING')}
              />
              <KPICard 
                title="No Configurados" 
                count={kpiStats.noConfigMonths} 
                color="text-gray-700" 
                icon={<AlertCircle size={20} />} 
                subtitle="Contactar con el Coordinador"
                isActive={filterStatus === 'NO_CONFIG'}
                onClick={() => setFilterStatus(filterStatus === 'NO_CONFIG' ? 'ALL' : 'NO_CONFIG')}
              />
              <KPICard 
                title="Licencias / Vacaciones" 
                count={kpiStats.specialCases} 
                color="text-blue-600" 
                icon={<Plane size={20} />} 
                subtitle="Casos especiales"
                isActive={filterStatus === 'SPECIAL'}
                onClick={() => setFilterStatus(filterStatus === 'SPECIAL' ? 'ALL' : 'SPECIAL')}
              />
              <KPICard 
                title="Desaprobados" 
                count={kpiStats.failedRes} 
                color="text-red-600" 
                icon={<XCircle size={20} />} 
                subtitle="Requiere atención"
                isActive={filterStatus === 'FAILED'}
                onClick={() => setFilterStatus(filterStatus === 'FAILED' ? 'ALL' : 'FAILED')}
              />
            </div>

            {/* MATRIZ */}
            <div className="bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col gap-4">
                {/* Fila 1: Filtros Globales y Buscador */}
                <div className="flex flex-wrap gap-4 justify-between items-center">
                  <div className="flex flex-wrap gap-4">
                    <select
                      className="border border-gray-300 rounded text-sm py-1.5 px-3 bg-white"
                      value={filters.section}
                      onChange={e => setFilters({ ...filters, section: e.target.value })}
                    >
                      <option value="Todas">Todas las Secciones</option>
                      <option value="Pediatría">Pediatría</option>
                      <option value="Medicina">Medicina</option>
                    </select>

                    <select
                      className="border border-gray-300 rounded text-sm py-1.5 px-3 bg-white"
                      value={filters.program}
                      onChange={e => setFilters({ ...filters, program: e.target.value })}
                    >
                      <option value="Todos">Todos los Programas</option>
                      <option value="Pediatría">Pediatría</option>
                      <option value="Cardiología">Cardiología</option>
                    </select>

                    <select
                      className="border border-gray-300 rounded text-sm py-1.5 px-3 bg-white"
                      value={filters.sede}
                      onChange={e => setFilters({ ...filters, sede: e.target.value })}
                    >
                      <option value="Todas">Todas las Sedes</option>
                      <option value="Hospital Central">Hospital Central</option>
                      <option value="Hospital Sur">Hospital Sur</option>
                    </select>

                    <select
                      className="border border-gray-300 rounded text-sm py-1.5 px-3 bg-white"
                      value={filters.year}
                      onChange={e => setFilters({ ...filters, year: e.target.value })}
                    >
                      <option value="Todos">Todos los Años</option>
                      <option value="R1">R1</option>
                      <option value="R2">R2</option>
                      <option value="R3">R3</option>
                      <option value="R4">R4</option>
                    </select>
                  </div>

                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar residente..."
                      className="pl-9 pr-4 py-2 border border-gray-300 rounded-md text-sm w-64"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                {/* Fila 2: Filtros Accionables por Estado */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <span className="text-xs font-bold text-gray-500 mr-2 uppercase flex items-center gap-1">
                    <Filter size={12} /> Mostrar solo:
                  </span>
                  {[
                    { id: 'ALL', label: 'Todos' },
                    { id: 'PENDING', label: 'Pendientes', color: 'text-yellow-700 bg-yellow-50 border-yellow-200' },
                    { id: 'NO_CONFIG', label: 'No Configurados', color: 'text-gray-700 bg-gray-100 border-gray-300' },
                    { id: 'FAILED', label: 'Desaprobados', color: 'text-red-700 bg-red-50 border-red-200' },
                    { id: 'SPECIAL', label: 'Licencias/Vac.', color: 'text-blue-700 bg-blue-50 border-blue-200' },
                    { id: 'READY', label: 'Calificado', color: 'text-green-700 bg-green-50 border-green-200' },
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setFilterStatus(f.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all whitespace-nowrap
                        ${filterStatus === f.id 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                          : `bg-white hover:bg-gray-50 ${f.color || 'border-gray-200 text-gray-600'}`}`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-gray-100 border-b border-gray-300 text-xs text-gray-700 uppercase">
                    <tr>
                      <th className="px-4 py-3 font-bold border-r border-gray-300 w-64 sticky left-0 bg-gray-100 z-10">
                        Residente
                      </th>
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <th key={i} className="px-2 py-3 border-r border-gray-300 text-center w-32">
                          Mes {i}
                        </th>
                      ))}
                      <th className="px-2 py-3 text-center w-20">Avance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredResidents.length > 0 ? (
                      filteredResidents.map(resident => {
                        const monthLabels = getResidentMonths(resident.startMonthIndex);
                        return (
                          <tr
                            key={resident.id}
                            className="border-b border-gray-200 hover:bg-gray-50"
                          >
                            <td className="px-4 py-3 font-medium border-r border-gray-300 sticky left-0 bg-white group-hover:bg-gray-50 z-10">
                              <div>
                                <p className="text-gray-900 font-bold">{resident.name}</p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                  {resident.program} • {resident.year}
                                </p>
                                <p className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-wide">
                                  {resident.sede}
                                </p>
                                <p className="text-[10px] text-gray-500 mt-0.5 italic">
                                  Coord.: Dr. Salazar
                                </p>
                              </div>
                            </td>
                            {resident.months.map((month, idx) => {
                              const config = STATUS_CONFIG[month.status];
                              const subsanationKey = `${resident.id}-${idx}`;
                              const hasSubsanation = !!subsanations[subsanationKey];

                              return (
                                <td
                                  key={idx}
                                  onClick={() => handleCellClick(resident, month, idx)}
                                  className="border-r border-gray-200 p-1 cursor-pointer hover:brightness-95 transition-all h-20 relative align-top"
                                  style={{ backgroundColor: config.hex }}
                                >
                                  <div className="flex flex-col h-full justify-between p-1">
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="text-[9px] font-bold text-gray-500 uppercase">
                                        {monthLabels[idx]}
                                      </span>
                                      <div
                                        className={`p-0.5 rounded-full ${month.status === 'NO_CONFIGURADO' ? 'text-gray-400' : config.color.split(' ')[1]}`}
                                      >
                                        {config.icon}
                                      </div>
                                    </div>
                                    <div className="flex flex-col gap-0.5">
                                      <span
                                        className={`text-[10px] font-bold leading-tight truncate ${config.color.split(' ')[1]}`}
                                      >
                                        {config.label}
                                      </span>
                                      {month.status === 'NO_CONFIGURADO' ? (
                                        <span className="text-[9px] text-gray-500 italic">
                                          No creado
                                        </span>
                                      ) : month.status === 'NO_MATRICULADO' ? (
                                        <span className="text-[9px] text-gray-500 italic">
                                          Prematriculado sin pago
                                        </span>
                                      ) : month.status !== 'LICENCIA' &&
                                        month.status !== 'VACACIONES' ? (
                                        <span className="text-[9px] text-gray-600 truncate">
                                          Tutor: {month.doc}
                                        </span>
                                      ) : null}
                                      {(hasSubsanation || month.subsanado) && (
  <span className="text-[9px] text-purple-700 font-semibold mt-0.5">
    Subsanado
  </span>
)}
                                    </div>
                                  </div>
                                </td>
                              );
                            })}
                            <td className="px-2 py-3 text-center font-bold text-gray-700 text-sm">
                              {calculateProgress(resident.months)}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-gray-500">
                          No hay residentes que coincidan con los filtros seleccionados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* --- VISTA: PASO 2 - GENERACIÓN DE ACTAS POR RESIDENTE --- */}
        {activeView === 'actas' && (
          <div className="animate-fade-in space-y-6">
            <button
              onClick={() => setActiveView('tracking')}
              className="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-1 font-medium mb-2 transition-colors"
            >
              <ArrowLeft size={16} /> Volver al Paso 1 (Seguimiento)
            </button>

            {/* ESTADO GLOBAL DEL PROCESO */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 relative overflow-hidden">
              <div
                className={`absolute top-0 left-0 w-2 h-full ${globalReady ? 'bg-green-500' : 'bg-yellow-500'}`}
              ></div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    {globalReady ? (
                      <CheckCircle className="text-green-500" />
                    ) : (
                      <AlertTriangle className="text-yellow-500" />
                    )}
                    Estado del Periodo: {globalReady ? 'Completo' : 'Requiere Atención'}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {globalReady
                      ? 'Todo listo. Puedes proceder a generar las Actas Finales.'
                      : 'Existen aún programas con notas incompletas'}
                  </p>
                </div>
              </div>
            </div>

            {/* GESTIÓN DE ACTAS FINAL POR RESIDENTE */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <CheckSquare className="text-gray-600" size={18} />
                  Generación de Actas por Residente
                </h3>
                <div className="ml-4">
                  {pendingActasCount > 0 ? (
                    <span className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                      Pendientes por generar: {pendingActasCount}
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300">
                      ✔ No hay pendientes
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleGenerateActasSeleccionadas()}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-xs font-bold shadow-sm flex items-center gap-2"
                  >
                    <FileText size={14} />
                    Generar Actas
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 text-xs text-gray-500 uppercase font-bold">
                    <tr>
                      <th className="px-6 py-3">
                        {(() => {
                          const eligibleIds = getEligibleActaResidentIds();
                          const allSelected = eligibleIds.length > 0 && eligibleIds.every(id => !!selectedResidentsForActa[id]);
                          return (
                            <div className="flex items-center">
                              <input
                                type="checkbox"
                                checked={allSelected}
                                onChange={handleToggleSelectAllEligibleActas}
                                className="h-4 w-4 text-blue-600 rounded border-gray-300"
                                title="Marcar todas las actas listas para generar"
                              />
                            </div>
                          );
                        })()}
                      </th>
                      <th className="px-6 py-3">Residente</th>
                      <th className="px-6 py-3">Periodo</th>
                      <th className="px-6 py-3">Programa</th>
                      <th className="px-6 py-3">Sede</th>
                      <th className="px-6 py-3">Año</th>
                      <th className="px-6 py-3">Estado</th>
                      <th className="px-6 py-3 text-center">Observaciones</th>
                      <th className="px-6 py-3">Acta Preliminar</th>
                      <th className="px-6 py-3">Acta Final</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {actasResidents.map(resident => {
                      const prelimNumber = generatedPrelimActs[resident.id];
                      const finalNumber = generatedFinalActs[resident.id];
                      const isSelected = !!selectedResidentsForActa[resident.id];

                      const actaStatus = getActaStatus(resident);
                      const cfg = ACTA_STATUS[actaStatus] || ACTA_STATUS.INCOMPLETO;

                      const selectable = canGeneratePrelim(resident) || canGenerateFinal(resident);

                      const statusBadge = (
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold border ${cfg.color}`}>
                          {cfg.icon}
                          {cfg.label}
                        </span>
                      );

                      return (
                        <tr key={resident.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <input
                              type="checkbox"
                              disabled={!selectable}
                              checked={isSelected}
                              onChange={() => handleToggleResidentSelection(resident.id)}
                              className="h-4 w-4 text-blue-600 rounded border-gray-300 disabled:opacity-40"
                            />
                          </td>
                          <td className="px-6 py-4 font-bold text-gray-900">{resident.name}</td>
                          <td className="px-6 py-4 text-gray-600">{resident.period}</td>
                          <td className="px-6 py-4 text-gray-600">{resident.program}</td>
                          <td className="px-6 py-4 text-gray-600">{resident.sede}</td>
                          <td className="px-6 py-4 text-gray-600">{resident.year}</td>
                          <td className="px-6 py-4">{statusBadge}</td>
                          <td className="px-6 py-4 text-center text-gray-600 text-xs">
                            <div className="space-y-1">
                              <div>
                                {(() => {
                                  const months = resident.months.slice(0, 6);

                                  const desaprobaciones = months.filter(m => m.status === 'DESAPROBADO').length;
                                  const licencias = months.filter(m => m.status === 'LICENCIA').length;

                                  if (desaprobaciones > 0) {
                                    return `${desaprobaciones} desaprobación${desaprobaciones > 1 ? 'es' : ''}`;
                                  }

                                  if (licencias > 0) {
                                    return `${licencias} licencia${licencias > 1 ? 's' : ''}`;
                                  }

                                  return '—';
                                })()}
                              </div>

                              {resident.__actaUpdatedByPrev && (
                                <div className="text-[11px] text-blue-700 font-semibold">
                                  Registro de periodo anterior
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {prelimNumber ? (
                              <span className="text-xs font-mono font-bold text-blue-800">
                                {prelimNumber}
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">--</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {finalNumber ? (
                              <span className="text-xs font-mono font-bold text-blue-800">
                                {finalNumber}
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">--</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL DETALLE (SOLO LECTURA + SUBSANACIÓN + FICHA) */}
      {selectedCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4 backdrop-blur-sm">
<div className="bg-white rounded-lg shadow-xl w-full max-w-sm max-h-[85vh] overflow-y-auto animate-fade-in-up border border-gray-200">

            <div
              className="p-4 flex justify-between items-center border-b border-gray-100"
              style={{ backgroundColor: STATUS_CONFIG[selectedCell.status].hex }}
            >
              <div className="flex items-center gap-2">
                {STATUS_CONFIG[selectedCell.status].icon}
                <h3 className="font-bold text-gray-800 text-sm">
                  Detalle: {selectedCell.monthLabel}
                </h3>
              </div>
              <button
                onClick={() => setSelectedCell(null)}
                className="text-gray-600 hover:text-gray-900 bg-white/50 rounded-full p-1 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="text-center border-b border-gray-100 pb-4">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                  Residente
                </p>
                <p className="text-lg font-bold text-gray-900 leading-tight">
                  {selectedCell.residentName}
                </p>
                <p className="text-[11px] text-gray-500 font-medium mt-0.5">
                  Año: {selectedCell.residentYear} • Programa: {selectedCell.residentProgram}
                </p>
              </div>

              {/* DESGLOSE DE ROTACIÓN Y SEDE */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                  <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                    <BookOpen size={10} /> Servicio/Rotación
                  </label>
                  <p className="text-sm font-semibold text-gray-800 mt-1">
                    {selectedCell.rotation}
                  </p>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                  <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                    <MapPin size={10} /> Sede de Rotación
                  </label>
                  <p className="text-sm font-semibold text-gray-800 mt-1">
                    {selectedCell.rotationSede}
                  </p>
                </div>
              </div>

              {/* DESGLOSE DE NOTAS (Conocimientos, Habilidades, Actitudes) */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-3 py-2 border-b border-gray-200">
                  <p className="text-xs font-bold text-gray-600 uppercase flex items-center gap-2">
                    <Award size={12} /> Esferas
                  </p>
                </div>
                {selectedCell.grade !== null ? (
                  <div className="p-3 grid grid-cols-3 gap-2 text-center divide-x divide-gray-100">
                    {['knowledge', 'skills', 'attitudes'].map(key => {
                      const label =
                        key === 'knowledge'
                          ? 'Conocim.'
                          : key === 'skills'
                          ? 'Habilid.'
                          : 'Actitud.';
                      const value = selectedCell.grades?.[key] ?? '--';
                      const isFailed =
                        typeof value === 'number' && value < 13;

                      return (
                        <div key={key}>
                          <span className="block text-[10px] text-gray-400 uppercase">
                            {label}
                          </span>
                          <span
                            className={`text-sm font-bold ${isFailed ? 'text-red-600' : 'text-gray-800'}`}
                          >
                            {value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-gray-400 italic">
                    No hay calificaciones registradas.
                  </div>
                )}
              </div>

              {/* Docente Info */}
              {selectedCell.doc !== '-' && (
                <div className="text-xs text-gray-500 text-center pt-2">
                  Evaluado por: <strong>{selectedCell.doc}</strong>
                </div>
              )}

              {/* Botones de Ficha */}
              {selectedCell.grade !== null && (
                <div className="flex flex-col gap-2 pt-2">                  <button
                    className="w-full text-xs font-semibold px-3 py-2 rounded-md border border-gray-200 text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2"
                    onClick={() => {}}
                  >
                    <Download size={14} />
                    Descargar ficha (PDF)
                  </button>
                </div>
              )}

              {/* Subsanación (solo si DESAPROBADO) */}
              {selectedCell.status === 'DESAPROBADO' && (
                <SubsanacionSection
                  selectedCell={selectedCell}
                  onRegistrar={handleRegistrarSubsanacion}
                />
              )}
              {/* Registro de Licencia */}
{selectedCell.status === 'LICENCIA' && (
  <LicenciaSection
    selectedCell={selectedCell}
    onRegistrarLicencia={(data) => {
      // Guardamos la licencia en el mismo objeto selectedCell
      const key = `${selectedCell.residentId}-${selectedCell.monthIndex}`;
      setSubsanations(prev => {
        const rec = getCellRecord(prev[key]);
        return {
          ...prev,
          [key]: { ...rec, licencia: { ...data, type: 'LICENCIA' } }
        };
      });

      setSelectedCell(prev => prev ? { ...prev, licencia: data } : prev);
    }}
    onRegistrarNota={(nota) => {
      const key = `${selectedCell.residentId}-${selectedCell.monthIndex}`;

      // Persistimos la nota de recuperación asociada a la licencia (solo prototipo)
      setSubsanations(prev => {
        const rec = getCellRecord(prev[key]);
        const licencia = rec.licencia ? { ...rec.licencia, licenciaNota: nota, type: 'LICENCIA' } : { licenciaNota: nota, type: 'LICENCIA' };
        return {
          ...prev,
          [key]: { ...rec, licencia }
        };
      });

      // Actualizamos el detalle del modal (para que se vean las 3 esferas y la nota final)
      setSelectedCell(prev => {
        if (!prev) return prev;

        const knowledge = nota?.sphereScores?.Conocimientos ?? null;
        const attitudes = nota?.sphereScores?.Actitudes ?? null;
        const skills = nota?.sphereScores?.Habilidades ?? null;

        return {
          ...prev,
          licenciaNota: nota,
          grade: typeof nota?.total === 'number' ? nota.total : prev.grade,
          grades: {
            knowledge,
            skills,
            attitudes,
          },
        };
      });
    }}
  />
)}


              {/* Mostrar info de subsanación si existe */}
              {selectedCell.subsanation && (
  <div className="mt-2 border border-emerald-200 bg-emerald-50 rounded-md p-3 text-xs text-emerald-800">
    <p className="font-bold mb-1">Subsanación registrada</p>

    <p>Esfera: <strong>{selectedCell.subsanation.sphere}</strong></p>
    <p>Tipo: <strong>{selectedCell.subsanation.type}</strong></p>

    {selectedCell.subsanation.comment && (
      <p>Comentario: <strong>{selectedCell.subsanation.comment}</strong></p>
    )}
  </div>
)}

              {/* Mostrar Licencia Registrada */}
{/* Mostrar Licencia Registrada */}
{selectedCell.licencia && (
  <div className="mt-2 border border-blue-200 bg-blue-50 rounded-md p-3 text-xs text-blue-800 space-y-2">
    <p className="font-bold mb-1">Licencia registrada</p>

    {selectedCell.licencia.file && (
      <p>Archivo adjunto: <strong>{selectedCell.licencia.file.name}</strong></p>
    )}

    <p>Tipo: <strong>{selectedCell.licencia.licenseType}</strong></p>

    {selectedCell.licencia.recoveryMonth && (
      <p>Recupera en: <strong>{selectedCell.licencia.recoveryMonth}</strong></p>
    )}

    {(selectedCell.licencia.recoveryStart || selectedCell.licencia.recoveryEnd) && (
      <p>
        Rango: 
        <strong> {selectedCell.licencia.recoveryStart || '--'} </strong> 
        hasta 
        <strong> {selectedCell.licencia.recoveryEnd || '--'} </strong>
      </p>
    )}

    {selectedCell.licencia.comment && (
      <p>Comentario: <strong>{selectedCell.licencia.comment}</strong></p>
    )}
  </div>
)}



{selectedCell.licenciaNota && (
  <div className="mt-2 border border-emerald-200 bg-emerald-50 rounded-md p-3 text-xs text-emerald-900 space-y-1">
    <p className="font-bold mb-1">Nota de recuperación registrada</p>
    <p>Conocimientos: <strong>{selectedCell.licenciaNota.sphereScores?.Conocimientos ?? '--'}</strong></p>
    <p>Actitudes: <strong>{selectedCell.licenciaNota.sphereScores?.Actitudes ?? '--'}</strong></p>
    <p>Habilidades: <strong>{selectedCell.licenciaNota.sphereScores?.Habilidades ?? '--'}</strong></p>
    <p className="mt-1">Nota final: <strong>{selectedCell.licenciaNota.total ?? '--'}</strong></p>
    {selectedCell.licenciaNota.comment && (
      <p>Comentario: <strong>{selectedCell.licenciaNota.comment}</strong></p>
    )}
  </div>
)}


            </div>
          </div>
        </div>
      )}
{/* MODAL: Regularización de periodos anteriores (Subsanación / Recuperación por licencia) */}
{showPreviousSubsModal && (
  <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 p-5">

      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-amber-100 rounded-md flex items-center justify-center">
            <AlertTriangle size={20} className="text-amber-600" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Registros pendientes de periodos anteriores</h2>
            <p className="text-[11px] text-gray-500">
              Registra subsanaciones o recuperaciones por licencia de periodos anteriores sin cambiar de periodo académico vigente.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setShowPreviousSubsModal(false);
            setPreviousSubsWizardStep('list');
            setSelectedPreviousSub(null);
            setPrevFormError('');
            setPrevSaveMessage('');
          }}
          className="p-2 rounded-md hover:bg-gray-100 text-gray-500"
          aria-label="Cerrar"
        >
          <X size={18} />
        </button>
      </div>

      {/* Mensaje de confirmación */}
      {prevSaveMessage && (
        <div className="mb-4 text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md p-3">
          {prevSaveMessage}
        </div>
      )}

      {/* LISTA */}
      {previousSubsWizardStep === 'list' && (
        <>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-gray-100 text-gray-700 border-b">
                <tr>
                  <th className="p-2 text-left font-medium">Residente</th>
                  <th className="p-2 text-left font-medium">Periodo</th>
                  <th className="p-2 text-left font-medium">Mes</th>
                  <th className="p-2 text-left font-medium">Sede</th>
                  <th className="p-2 text-left font-medium">Tipo</th>
                  <th className="p-2 text-left font-medium">Esfera</th>
                  <th className="p-2 text-left font-medium">Estado</th>
                  <th className="p-2 text-left font-medium">Acción</th>
                </tr>
              </thead>
              <tbody>
                {previousSubs.map((item, index) => {
                  const registered = !!previousSubsRegistry[item.id];
                  return (
                    <tr key={item.id} className={`${index % 2 ? 'bg-gray-50' : 'bg-white'} border-t`}>
                      <td className="p-2">{item.resident}</td>
                      <td className="p-2">{item.period}</td>
                      <td className="p-2">{item.month}</td>
                      <td className="p-2">{item.sede}</td>
                      <td className="p-2">
                        {item.tipo === 'RECUPERACION_LICENCIA' ? 'Recuperación por licencia' : 'Subsanación'}
                      </td>
                      <td className="p-2">{item.sphere}</td>
                      <td className="p-2">
                        {registered ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                            <CheckCircle size={12} /> Registrado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                            <Clock size={12} /> Pendiente
                          </span>
                        )}
                      </td>
                      <td className="p-2">
                        {registered ? (
                          <span className="inline-flex items-center px-3 py-1 text-[11px] font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300">
                            Registrado
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setPrevSaveMessage('');
                              setPrevFormError('');
                              setPrevFile(null);
                              setPrevComment('');
                              if (item.tipo === 'SUBSANACION') setPrevSphere(item.sphere);
                              setSelectedPreviousSub(item);
                              setPreviousSubsWizardStep('form');
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] px-3 py-1 rounded-md"
                          >
                            Registrar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-[11px] text-gray-500">
              * Importante: al registrar aquí se refleja un <strong>cambio de estado</strong> en la tabla de Actas (periodo y observación).
            </p>
            <button
              onClick={() => setShowPreviousSubsModal(false)}
              className="px-4 py-2 text-xs text-gray-600 hover:bg-gray-100 rounded-md"
            >
              Cerrar
            </button>
          </div>
        </>
      )}

      {/* FORM */}
      {previousSubsWizardStep === 'form' && selectedPreviousSub && (
        <div className="space-y-3">
          <button
            onClick={() => {
              setPreviousSubsWizardStep('list');
              setSelectedPreviousSub(null);
              setPrevFormError('');
            }}
            className="text-xs text-blue-700 hover:underline inline-flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Volver
          </button>

          <div className="text-xs text-gray-700 border border-gray-200 rounded-lg p-3 bg-gray-50">
            <p><span className="text-gray-500">Residente:</span> <strong>{selectedPreviousSub.resident}</strong></p>
            <p><span className="text-gray-500">Periodo:</span> <strong>{selectedPreviousSub.period}</strong> • <span className="text-gray-500">Mes:</span> <strong>{selectedPreviousSub.month}</strong></p>
            <p><span className="text-gray-500">Sede:</span> <strong>{selectedPreviousSub.sede}</strong></p>
            <p><span className="text-gray-500">Tipo:</span> <strong>{selectedPreviousSub.tipo === 'RECUPERACION_LICENCIA' ? 'Recuperación por licencia' : 'Subsanación'}</strong></p>
            <p><span className="text-gray-500">Esfera:</span> <strong>{selectedPreviousSub.sphere}</strong></p>
          </div>

          {prevFormError && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-2">
              {prevFormError}
            </div>
          )}

          {/* RECUPERACIÓN POR LICENCIA: registrar nota completa (3 esferas) */}
          {selectedPreviousSub.tipo === 'RECUPERACION_LICENCIA' ? (
            <div className="space-y-2">
              <div className="text-xs text-gray-600 bg-blue-50 border border-blue-200 rounded-md p-3">
                Esta recuperación por licencia requiere registrar la <strong>nota completa</strong> (3 esferas: Conocimientos, Actitudes y Habilidades).
              </div>

              <LicenciaSection
                selectedCell={{
                  status: 'LICENCIA',
                  licencia: {
                    timestamp: 'Licencia registrada (histórico)',
                    file: { name: 'licencia.pdf' },
                    recoveryMonth: selectedPreviousSub.month,
                    licenseType: 'Descanso médico',
                    comment: 'Ejemplo de licencia previa registrada.',
                  },
                  licenciaNota: null,
                }}
                onRegistrarLicencia={() => {}}
                setJustRegisteredLicencia={() => {}}
                onRegistrarNota={() => {
                  const now = new Date().toLocaleString();
                  setPreviousSubsRegistry(prev => ({
                    ...prev,
                    [selectedPreviousSub.id]: { registeredAt: now, tipo: selectedPreviousSub.tipo }
                  }));

                  // REFLEJO EN TABLA ACTAS (BONUS): cambia periodo/observación
                  setActaOverrides(prev => ({
                    ...prev,
                    [selectedPreviousSub.residentId]: {
                      ...prev[selectedPreviousSub.residentId],
                      period: selectedPreviousSub.period,
                      updatedByPrev: true,
                      updatedAt: now,
                      isReady: true,
                      hint: 'Se registró recuperación por licencia (periodo anterior).',
                    }
                  }));

                  setPrevSaveMessage('✅ Registro guardado correctamente. Se actualizó el estado del acta en la tabla principal.');
                  setPreviousSubsWizardStep('list');
                  setSelectedPreviousSub(null);
                }}
              />
            </div>
          ) : (
            /* SUBSANACIÓN: registrar una esfera (independiente) */
            <div className="space-y-3 p-4 rounded-lg border border-amber-300 bg-amber-50/60 shadow-sm">
              <p className="text-sm font-semibold text-amber-700 flex items-center gap-1">
                <AlertTriangle size={14} className="text-amber-600" />
                Registrar Subsanación (periodo anterior)
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block mb-1 text-gray-500">Esfera *</label>
                  <input
                    className="w-full border border-gray-300 rounded-md px-2 py-1 bg-gray-50"
                    value={prevSphere}
                    disabled
                  />
                </div>

                <div>
                  <label className="block mb-1 text-gray-500">Documento *</label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-2 py-1"
                    value={prevDocType}
                    onChange={(e) => setPrevDocType(e.target.value)}
                  >
                    <option>Examen</option>
                    <option>Acta de Comité</option>
                    <option>Ficha de Evaluación</option>
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-gray-500">{prevLimitLabel}</p>

              <div className="text-xs">
                <label className="block mb-1 text-gray-500">Adjuntar archivo *</label>
                <input
                  type="file"
                  className="w-full text-xs border border-gray-300 rounded-md px-2 py-1"
                  onChange={(e) => setPrevFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="text-xs">
                <label className="block mb-1 text-gray-500">Comentario</label>
                <textarea
                  className="w-full border border-gray-300 rounded-md px-2 py-1 text-xs resize-none"
                  rows={2}
                  placeholder="Agregar un comentario..."
                  value={prevComment}
                  onChange={(e) => setPrevComment(e.target.value)}
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setPrevFormError('');
                    if (!prevDocType || !prevFile) {
                      setPrevFormError('Completa el documento y adjunta un archivo para registrar.');
                      return;
                    }

                    const now = new Date().toLocaleString();
                    setPreviousSubsRegistry(prev => ({
                      ...prev,
                      [selectedPreviousSub.id]: { registeredAt: now, tipo: selectedPreviousSub.tipo }
                    }));

                    // REFLEJO EN ACTAS (BONUS): cambia periodo/observación (ejemplo)
                    setActaOverrides(prev => ({
                      ...prev,
                      [selectedPreviousSub.residentId]: {
                        ...prev[selectedPreviousSub.residentId],
                        period: selectedPreviousSub.period,
                        updatedByPrev: true,
                        updatedAt: now,
                        // Ejemplo: si con esta subsanación se completó todo, lo ponemos listo.
                        // Si aún tuviera pendientes en el semestre, podría seguir en preliminar.
                        isReady: true,
                        hint: 'Se registró subsanación (periodo anterior).',
                      }
                    }));

                    setPrevSaveMessage('✅ Subsanación registrada. Se actualizó el estado del acta en la tabla principal.');
                    setPreviousSubsWizardStep('list');
                    setSelectedPreviousSub(null);
                  }}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-md shadow-sm"
                >
                  Guardar registro
                </button>

                <button
                  onClick={() => {
                    setPreviousSubsWizardStep('list');
                    setSelectedPreviousSub(null);
                    setPrevFormError('');
                  }}
                  className="flex-1 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold px-3 py-2 rounded-md border border-gray-200 shadow-sm"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  </div>
)}

      {/* MODAL ÉXITO GENERACIÓN ACTA(S) */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 text-center animate-fade-in-up border border-gray-200">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4 ring-8 ring-green-50">
              <FileText className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {(() => {
                const types = Array.from(new Set(showSuccessModal.detail.map(d => d.tipo)));
                const t = types.length === 1 ? types[0] : null;

                const titlePlural =
                  t === 'Acta Preliminar' ? 'Actas Preliminares Generadas' :
                  t === 'Acta Final' ? 'Actas Finales Generadas' :
                  'Actas Generadas';

                const titleSingular =
                  t === 'Acta Preliminar' ? 'Acta Preliminar Generada Correctamente' :
                  t === 'Acta Final' ? 'Acta Final Generada Correctamente' :
                  'Acta Generada Correctamente';

                return showSuccessModal.total > 1 ? titlePlural : titleSingular;
              })()}
            </h3>
            <p className="text-sm text-gray-500 mb-4 px-4">
              {(() => {
                const types = Array.from(new Set(showSuccessModal.detail.map(d => d.tipo)));
                const t = types.length === 1 ? types[0] : null;

                const labelPlural =
                  t === 'Acta Preliminar' ? 'actas preliminares' :
                  t === 'Acta Final' ? 'actas finales' :
                  'actas';

                const labelSingular =
                  t === 'Acta Preliminar' ? 'acta preliminar' :
                  t === 'Acta Final' ? 'acta final' :
                  'acta';

                return showSuccessModal.total > 1
                  ? `Se han generado ${showSuccessModal.total} ${labelPlural} para los residentes seleccionados.`
                  : `Se ha generado el ${labelSingular} para el residente seleccionado.`;
              })()}
            </p>
            <div className="max-h-40 overflow-y-auto text-left text-xs mb-4">
              {showSuccessModal.detail.map(item => (
                <div key={item.id} className="flex justify-between gap-2 py-1 border-b border-gray-100">
                  <span className="font-medium text-gray-700 truncate">
                    {item.name} • {item.tipo}
                  </span>
                  <span className="font-mono text-blue-800">{item.actNumber}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-gray-400 mb-4">
              Las notas del periodo han sido bloqueadas únicamente para los residentes con Acta Final generada
              y el documento será procesado automáticamente por el Área de Especialización.
            </p>
            <button
              onClick={() => setShowSuccessModal(null)}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 w-full font-bold shadow-md text-sm"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
// Sección de Subsanación (componente pequeño solo para el modal)
const SubsanacionSection = ({ selectedCell, onRegistrar }) => {
  const [sphere, setSphere] = useState('Conocimientos');
  const [docType, setDocType] = useState('Examen');
  const [limitLabel, setLimitLabel] = useState('');
  const [file, setFile] = useState(null);
  const [comment, setComment] = useState('');

  const registeredSubs = Array.isArray(selectedCell?.subsanations) ? selectedCell.subsanations : [];

  React.useEffect(() => {
    if (!selectedCell) return;
    if (sphere === 'Conocimientos') {
      setLimitLabel('Hasta 30 días desde la notificación');
    } else if (sphere === 'Actitudes') {
      setLimitLabel('Hasta 60 días desde la notificación');
    } else {
      setLimitLabel('Hasta 30 días desde la notificación');
    }
  }, [sphere, selectedCell]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onRegistrar({
      sphere,
      type: docType,
      limitLabel,
      file,
      comment,
      registroFecha: new Date().toISOString().slice(0, 10),
      registradoPor: 'María López',
    });

    // reset mínimos (manteniendo esfera seleccionada para registrar otra rápidamente)
    setFile(null);
    setComment('');
  };

  return (
    <div className="mt-4 space-y-3">
      {/* Lista de subsanaciones registradas (si existen) */}
      {registeredSubs.length > 0 && (
        <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/60">
          <p className="text-xs font-bold text-emerald-800 mb-2 flex items-center gap-1">
            <CheckCircle size={14} className="text-emerald-700" />
            Subsanaciones registradas ({registeredSubs.length})
          </p>

          <div className="space-y-2">
            {registeredSubs.map((s, idx) => (
              <div key={`${s.sphere}-${idx}`} className="flex items-start justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-700 truncate">{s.sphere}</p>
                  <p className="text-[11px] text-gray-500">
                    {s.type || 'Documento'}
                  </p>
                  {s.comment ? (
                    <p className="text-[11px] text-gray-500 italic truncate">“{s.comment}”</p>
                  ) : null}
                </div>
                <span className="text-[10px] px-2 py-1 rounded-full border border-emerald-200 bg-white text-emerald-700 font-bold">
                  Registrada
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Formulario: registrar nueva subsanación (o actualizar una existente de la misma esfera) */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3 p-4 rounded-lg border border-amber-300 bg-amber-50/60 shadow-sm"
      >
        <p className="text-sm font-semibold text-amber-700 flex items-center gap-1">
          <AlertTriangle size={14} className="text-amber-600" />
          Registrar Subsanación
        </p>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <label className="block mb-1 text-gray-500">Esfera</label>
            <select
              className="w-full border border-gray-300 rounded-md px-2 py-1"
              value={sphere}
              onChange={e => setSphere(e.target.value)}
            >
              <option>Conocimientos</option>
              <option>Habilidades</option>
              <option>Actitudes</option>
            </select>

            {registeredSubs.some(s => s.sphere === sphere) && (
              <p className="mt-1 text-[10px] text-gray-500">
                Ya existe una subsanación para esta esfera: al guardar, se actualizará.
              </p>
            )}
          </div>

          <div>
            <label className="block mb-1 text-gray-500">Documento</label>
            <select
              className="w-full border border-gray-300 rounded-md px-2 py-1"
              value={docType}
              onChange={e => setDocType(e.target.value)}
            >
              <option>Examen</option>
              <option>Acta de Comité</option>
              <option>Ficha de Evaluación</option>
            </select>
          </div>
        </div>

        <p className="text-[11px] text-gray-500">{limitLabel}</p>

        <div className="text-xs">
          <label className="block mb-1 text-gray-500">Adjuntar archivo</label>
          <input
            type="file"
            className="w-full text-xs border border-gray-300 rounded-md px-2 py-1"
            onChange={e => setFile(e.target.files[0] || null)}
          />
        </div>

        <div className="text-xs">
          <label className="block mb-1 text-gray-500">Comentario</label>
          <textarea
            className="w-full border border-gray-300 rounded-md px-2 py-1 text-xs resize-none"
            rows={2}
            placeholder="Agregar un comentario..."
            value={comment}
            onChange={e => setComment(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="w-full mt-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-md shadow-sm"
        >
          Guardar subsanación
        </button>
      </form>
    </div>
  );
};

/// Sección de Registro de Licencia + Registro de Nota (Recuperación)
const LicenciaSection = ({ selectedCell, onRegistrarLicencia, onRegistrarNota }) => {
  const [activeTab, setActiveTab] = useState('licencia'); // 'licencia' | 'nota'

  // --- Formulario de licencia (existente) ---
  const [file, setFile] = useState(null);
  const [recoveryMonth, setRecoveryMonth] = useState('');
  const [recoveryStart, setRecoveryStart] = useState('');
  const [recoveryEnd, setRecoveryEnd] = useState('');
  const [licenseType, setLicenseType] = useState('Asunto personal');
  const [comment, setComment] = useState('');

  // Consideramos "licencia registrada" si ya existe en selectedCell
  const licenciaRegistrada = !!selectedCell?.licencia;

  // --- Config de preguntas por esfera (mock del prototipo) ---
  // En una integración real esto vendrá configurado por rotación.
  const QUESTIONS_PER_SPHERE = {
    Conocimientos: 4,
    Actitudes: 4,
    Habilidades: 4,
  };

  // Inicializar respuestas (0–9) por esfera
  const initAnswers = () => ({
    Conocimientos: Array.from({ length: QUESTIONS_PER_SPHERE.Conocimientos }, () => ''),
    Actitudes: Array.from({ length: QUESTIONS_PER_SPHERE.Actitudes }, () => ''),
    Habilidades: Array.from({ length: QUESTIONS_PER_SPHERE.Habilidades }, () => ''),
  });

  const [answers, setAnswers] = useState(() => {
    // Si ya hay nota registrada, precargar
    const prev = selectedCell?.licenciaNota?.answers;
    return prev ? prev : initAnswers();
  });

  const [notaComment, setNotaComment] = useState(selectedCell?.licenciaNota?.comment || '');
  const [notaError, setNotaError] = useState('');

  const canOpenNotaTab = licenciaRegistrada || (!!file && !!licenseType && (!!recoveryStart || !!recoveryEnd || !!recoveryMonth));

  const to20 = (avg0to9) => {
    // Convierte promedio 0–9 a escala 0–20 (redondeado)
    if (typeof avg0to9 !== 'number' || Number.isNaN(avg0to9)) return null;
    return Math.round((avg0to9 / 9) * 20);
  };

  const computeScores = () => {
    const spheres = Object.keys(QUESTIONS_PER_SPHERE);
    const perSphere = {};
    spheres.forEach((s) => {
      const vals = (answers[s] || [])
        .map(v => (v === '' ? null : Number(v)))
        .filter(v => v !== null && !Number.isNaN(v));
      if (vals.length === 0) {
        perSphere[s] = { avg0to9: null, score0to20: null };
        return;
      }
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      perSphere[s] = { avg0to9: avg, score0to20: to20(avg) };
    });

    const validScores = spheres
      .map(s => perSphere[s].score0to20)
      .filter(v => typeof v === 'number');

    const total = validScores.length ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length) : null;

    return { perSphere, total };
  };

  const { perSphere, total } = computeScores();

  const handleSubmitLicencia = (e) => {
    e.preventDefault();
    const newEntry = {
      timestamp: new Date().toLocaleString(),
      file,
      recoveryMonth,
      recoveryStart,
      recoveryEnd,
      licenseType,
      comment
    };
    onRegistrarLicencia(newEntry);
    // luego de guardar licencia, habilitamos el tab de nota automáticamente
    setActiveTab('nota');
  };

  const handleChangeAnswer = (sphere, idx, value) => {
    const clean = value === '' ? '' : Math.max(0, Math.min(9, Number(value)));
    setAnswers(prev => {
      const next = { ...prev, [sphere]: [...(prev[sphere] || [])] };
      next[sphere][idx] = clean === '' ? '' : String(clean);
      return next;
    });
  };

  const handleGuardarNota = () => {
    setNotaError('');

    // Validación: todas las preguntas deben tener valor 0–9
    const spheres = Object.keys(QUESTIONS_PER_SPHERE);
    for (const s of spheres) {
      const arr = answers[s] || [];
      if (arr.some(v => v === '')) {
        setNotaError('Completa todas las preguntas (0 a 9) para registrar la nota.');
        return;
      }
    }

    const notaEntry = {
      timestamp: new Date().toLocaleString(),
      answers,
      // Mapeo a las 3 esferas del prototipo
      sphereScores: {
        Conocimientos: perSphere.Conocimientos.score0to20,
        Actitudes: perSphere.Actitudes.score0to20,
        Habilidades: perSphere.Habilidades.score0to20,
      },
      total,
      comment: notaComment,
    };

    if (typeof onRegistrarNota === 'function') onRegistrarNota(notaEntry);
  };

  return (
    <div className="mt-4 space-y-3">
      {/* Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('licencia')}
          className={`flex-1 text-xs font-bold px-3 py-2 rounded-md border shadow-sm
            ${activeTab === 'licencia'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50'}`}
        >
          Datos de Licencia
        </button>

        <button
          type="button"
          onClick={() => canOpenNotaTab && setActiveTab('nota')}
          disabled={!canOpenNotaTab}
          className={`flex-1 text-xs font-bold px-3 py-2 rounded-md border shadow-sm
            ${!canOpenNotaTab ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' : ''}
            ${activeTab === 'nota' && canOpenNotaTab
              ? 'bg-emerald-600 text-white border-emerald-600'
              : canOpenNotaTab
                ? 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                : ''}`}
          title={!canOpenNotaTab ? 'Complete y guarde la licencia para registrar la nota.' : ''}
        >
          Registrar Nota
        </button>
      </div>

      {/* TAB 1: LICENCIA */}
      {activeTab === 'licencia' && (
  licenciaRegistrada ? (
    <div className="space-y-3 p-4 rounded-lg border border-blue-300 bg-blue-50/60 shadow-sm">
      <p className="text-sm font-semibold text-blue-700 flex items-center gap-1">
        <Calendar size={14} className="text-blue-600" />
        Datos de Licencia
      </p>

      <div className="text-xs text-blue-900 space-y-1">
        {selectedCell?.licencia?.file && (
          <p>Archivo adjunto: <strong>{selectedCell.licencia.file.name}</strong></p>
        )}
        <p>Tipo: <strong>{selectedCell?.licencia?.licenseType || '--'}</strong></p>

        {selectedCell?.licencia?.recoveryMonth && (
          <p>Recupera en: <strong>{selectedCell.licencia.recoveryMonth}</strong></p>
        )}

        {(selectedCell?.licencia?.recoveryStart || selectedCell?.licencia?.recoveryEnd) && (
          <p>
            Rango:
            <strong> {selectedCell.licencia.recoveryStart || '--'} </strong>
            hasta
            <strong> {selectedCell.licencia.recoveryEnd || '--'} </strong>
          </p>
        )}

        {selectedCell?.licencia?.comment && (
          <p>Comentario: <strong>{selectedCell.licencia.comment}</strong></p>
        )}
      </div>

      <button
        type="button"
        onClick={() => setActiveTab('nota')}
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-md shadow-sm"
      >
        Ir a Registrar Nota
      </button>
    </div>
  ) : (
    <form
      onSubmit={handleSubmitLicencia}
      className="space-y-3 p-4 rounded-lg border border-blue-300 bg-blue-50/60 shadow-sm"
    >
      <p className="text-sm font-semibold text-blue-700 flex items-center gap-1">
        <Calendar size={14} className="text-blue-600" />
        Registrar Licencia
      </p>

      {/* Tipo de licencia */}
      <div className="text-xs">
        <label className="block mb-1 text-gray-500">Tipo de licencia</label>
        <select
          className="w-full border border-gray-300 rounded-md px-2 py-1"
          value={licenseType}
          onChange={e => setLicenseType(e.target.value)}
        >
          <option>Asunto personal</option>
          <option>Maternidad</option>
          <option>Descanso médico</option>
        </select>
      </div>

      {/* Adjuntar archivo */}
      <div className="text-xs">
        <label className="block mb-1 text-gray-500">Adjuntar licencia</label>
        <input
          type="file"
          className="w-full border border-gray-300 rounded-md px-2 py-1 text-xs"
          onChange={e => setFile(e.target.files[0] || null)}
        />
      </div>

      {/* Mes donde se recuperará (placeholder del prototipo) */}
      <div className="text-xs">
        <label className="block mb-1 text-gray-500">Periodo de recuperación</label>
        <input
          type="text"
          className="w-full border border-gray-300 rounded-md px-2 py-1 text-xs"
          placeholder="Ej: 2026-I / Mes 5"
          value={recoveryMonth}
          onChange={e => setRecoveryMonth(e.target.value)}
        />
      </div>

      {/* Rango de fechas opcional */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <label className="block mb-1 text-gray-500">Fecha inicio</label>
          <input
            type="date"
            className="w-full border border-gray-300 rounded-md px-2 py-1"
            value={recoveryStart}
            onChange={e => setRecoveryStart(e.target.value)}
          />
        </div>

        <div>
          <label className="block mb-1 text-gray-500">Fecha fin</label>
          <input
            type="date"
            className="w-full border border-gray-300 rounded-md px-2 py-1"
            value={recoveryEnd}
            onChange={e => setRecoveryEnd(e.target.value)}
          />
        </div>
      </div>

      {/* Comentario */}
      <div className="text-xs">
        <label className="block mb-1 text-gray-500">Comentario</label>
        <textarea
          className="w-full border border-gray-300 rounded-md px-2 py-1 text-xs resize-none"
          rows={2}
          placeholder="Agregar un comentario..."
          value={comment}
          onChange={e => setComment(e.target.value)}
        />
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-2 rounded-md shadow-sm"
      >
        Guardar licencia
      </button>
    </form>
  )
)}

      {/* TAB 2: NOTA */}
      {activeTab === 'nota' && (
        <div className="space-y-3 p-4 rounded-lg border border-emerald-300 bg-emerald-50/60 shadow-sm">
          <p className="text-sm font-semibold text-emerald-700 flex items-center gap-1">
            <Award size={14} className="text-emerald-600" />
            Registrar Nota (Recuperación)
          </p>

          <p className="text-[11px] text-gray-500">
            Escala por pregunta: <strong>0 a 9</strong>. El sistema calcula el promedio por esfera y lo convierte a <strong>0 a 20</strong>.
          </p>

          {notaError && (
            <div className="text-xs bg-red-50 border border-red-200 text-red-700 rounded-md p-2">
              {notaError}
            </div>
          )}

          {['Conocimientos', 'Actitudes', 'Habilidades'].map((sphere) => (
            <div key={sphere} className="border border-emerald-200 bg-white rounded-md p-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-gray-800">{sphere}</p>
                <p className="text-[11px] text-gray-500">
                  Nota esfera (0–20): <strong>{perSphere[sphere]?.score0to20 ?? '--'}</strong>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2">
                {(answers[sphere] || []).map((val, i) => (
                  <div key={i} className="text-xs">
                    <label className="block mb-1 text-gray-500">P{i + 1}</label>
                    <select
                      className="w-full border border-gray-300 rounded-md px-2 py-1"
                      value={val}
                      onChange={(e) => handleChangeAnswer(sphere, i, e.target.value)}
                    >
                      <option value="">--</option>
                      {Array.from({ length: 10 }, (_, n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between border-t border-emerald-200 pt-3">
            <p className="text-xs text-gray-600">
              Nota final (0–20):
            </p>
            <p className="text-sm font-bold text-emerald-700">
              {typeof total === 'number' ? total : '--'}
            </p>
          </div>

          <div className="text-xs">
            <label className="block mb-1 text-gray-500">Comentario (opcional)</label>
            <textarea
              className="w-full border border-gray-300 rounded-md px-2 py-1 text-xs resize-none"
              rows={2}
              placeholder="Agregar un comentario..."
              value={notaComment}
              onChange={e => setNotaComment(e.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={handleGuardarNota}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-md shadow-sm"
          >
            Guardar nota
          </button>
        </div>
      )}
    </div>
  );
};



