// Selección manual de avisos con enlace al empleador. Corte del 15/12/2026.
const jobExamples=[
  {
    "role": "pm",
    "company": "Coderio",
    "title": "Project Manager - Híbrido",
    "location": "CABA, Argentina",
    "region": "Argentina",
    "url": "https://jobs.lever.co/coderio/647f0b19-0655-4a69-bf48-5d2eb81329b8",
    "detail": "Valora PMP, PMI-ACP, CSM o PSM. Pide experiencia gestionando proyectos de software y liderando equipos.",
    "certs": [
      "pmp",
      "csm",
      "psm"
    ],
    "kind": "Deseable"
  },
  {
    "role": "pm",
    "company": "Xometry",
    "title": "Website Project Manager",
    "location": "Argentina",
    "region": "Argentina",
    "url": "https://job-boards.greenhouse.io/xometry/jobs/5208521007",
    "detail": "Valora CAPM o PMP para coordinar proyectos web. También busca experiencia llevando varios proyectos en simultáneo.",
    "certs": [
      "capm",
      "pmp"
    ],
    "kind": "Deseable"
  },
  {
    "role": "pm",
    "company": "NISC",
    "title": "Implementation Project Manager",
    "location": "Atlanta, Estados Unidos",
    "region": "Exterior",
    "url": "https://job-boards.greenhouse.io/nisc/jobs/8348092",
    "detail": "Exige PMP para este puesto de implementación. La certificación de Scrum Master se menciona como preferencia adicional.",
    "certs": [
      "pmp"
    ],
    "kind": "Requisito"
  },
  {
    "role": "scrum",
    "company": "AspenView Technology Partners",
    "title": "Scrum Master and Delivery Lead",
    "location": "CABA o GBA, Argentina",
    "region": "Argentina",
    "url": "https://job-boards.greenhouse.io/aspenviewtech/jobs/4549779009",
    "detail": "Valora PSM, CSM o SAFe. Busca experiencia coordinando entregas de software y capacidad para conducir reuniones en inglés.",
    "certs": [
      "psm",
      "csm"
    ],
    "kind": "Deseable"
  },
  {
    "role": "scrum",
    "company": "Mobiik",
    "title": "Scrum Master Sr",
    "location": "Ciudad de México, México",
    "region": "Otra LATAM",
    "url": "https://job-boards.greenhouse.io/mobiik/jobs/7420707",
    "detail": "Valora CSM, PSM I, una credencial equivalente o la intención de certificarte. Pide entre 2 y 4 años gestionando proyectos tecnológicos o digitales.",
    "certs": [
      "psm",
      "csm"
    ],
    "kind": "Deseable"
  },
  {
    "role": "product",
    "company": "Devoteam",
    "title": "ES- Product Owner + INGLÉS",
    "location": "Madrid, España",
    "region": "Exterior",
    "url": "https://jobs.smartrecruiters.com/Devoteam/744000162037917",
    "detail": "En este puesto de Product Owner se valora PSPO, CSPO, PMP o equivalente. El inglés fluido sí es imprescindible.",
    "certs": [
      "pspo",
      "pmp"
    ],
    "kind": "Deseable"
  },
  {
    "role": "fde",
    "company": "Santex",
    "title": "Senior Forward Deployed Engineer",
    "location": "Córdoba, Argentina",
    "region": "Argentina",
    "url": "https://job-boards.greenhouse.io/santex/jobs/8939760002",
    "detail": "Pide experiencia en programación, integración de APIs y proyectos con agentes de IA. También busca trato directo con clientes e inglés avanzado.",
    "certs": [],
    "kind": "Sin mención"
  },
  {
    "role": "fde",
    "company": "Workwize",
    "title": "Forward Deployed Engineer (Client-Facing) | LATAM, Remote (US time zones)",
    "location": "Argentina y otros países de LATAM, remoto",
    "region": "Argentina",
    "url": "https://job-boards.greenhouse.io/workwize/jobs/5042891101",
    "detail": "Busca unos cuatro años o más entregando software en producción, integraciones y trato con clientes. Cuenta la experiencia freelance. Requiere inglés y horario de EE. UU.",
    "certs": [],
    "kind": "Sin mención"
  },
  {
    "role": "data",
    "company": "AspenView Technology Partners",
    "title": "Senior Reporting and BI Analyst (Power BI)",
    "location": "Buenos Aires, Argentina",
    "region": "Argentina",
    "url": "https://job-boards.greenhouse.io/aspenviewtech/jobs/4549337009",
    "detail": "Pide al menos tres años en informes, inteligencia de negocios o análisis y práctica con Power BI o similar. Acepta experiencia equivalente al título universitario.",
    "certs": [],
    "kind": "Sin mención"
  },
  {
    "role": "data",
    "company": "Continental",
    "title": "Sr Data Analytics Engineer",
    "location": "Jundiaí, Brasil",
    "region": "Otra LATAM",
    "url": "https://jobs.continental.com/en/detail-page/job-detail/REF99893F-p-9d0caf2bde34bdf53e1a1c7414f6e797/sr-data-analytics-engineer/",
    "detail": "Valora PL-300 para este puesto de ingeniería de datos. Pide al menos cuatro años en analítica o inteligencia de negocios, manejo de DAX, lenguaje M y modelado de datos.",
    "certs": [
      "pl300"
    ],
    "kind": "Deseable"
  },
  {
    "role": "arch",
    "company": "KMS Technology",
    "title": "Cloud Architect",
    "location": "Guadalajara, México",
    "region": "Otra LATAM",
    "url": "https://jobs.smartrecruiters.com/kmstechnology1/744000151661540",
    "detail": "Aviso cerrado. Exigía AWS Certified Solutions Architect de nivel Associate como mínimo, con preferencia por Professional, y cinco años en DevOps, infraestructura o arquitectura de nube.",
    "certs": [
      "saa"
    ],
    "kind": "Requisito"
  },
  {
    "role": "auto",
    "company": "Sigmoid",
    "title": "Power Automate and Power Apps Developer",
    "location": "Bengaluru, India",
    "region": "Exterior",
    "url": "https://job-boards.greenhouse.io/sigmoid/jobs/8956084002",
    "detail": "Valora PL-900 y menciona PL-500, que Microsoft retiró el 30/06/2026. Pide práctica con Power Automate, conectores y automatización robótica.",
    "certs": [
      "pl900"
    ],
    "kind": "Deseable"
  },
  {
    "role": "analytics",
    "company": "Leega",
    "title": "Engenheiro(a) de Dados Junior (Google Cloud)",
    "location": "São Paulo, Brasil",
    "region": "Otra LATAM",
    "url": "https://leega.gupy.io/jobs/12797524?jobBoardSource=gupy_portal",
    "detail": "Valora Google Cloud Professional Data Engineer. Aunque el título dice junior, pide dos años en ingeniería de datos y uno con Google Cloud.",
    "certs": [
      "gde"
    ],
    "kind": "Deseable"
  },
  {
    "role": "analytics",
    "company": "Porto",
    "title": "Engenheiro (a) de Dados Sênior",
    "location": "Campos Elíseos, Brasil",
    "region": "Otra LATAM",
    "url": "https://porto.gupy.io/jobs/12625877",
    "detail": "Valora credenciales vigentes como Google Cloud Professional Data Engineer. Pide experiencia desde la definición del producto de datos hasta su puesta en producción y mantenimiento.",
    "certs": [
      "gde"
    ],
    "kind": "Deseable"
  },
  {
    "role": "ml",
    "company": "Artefact",
    "title": "AI Applied Engineer",
    "location": "Montreal, Canadá",
    "region": "Exterior",
    "url": "https://job-boards.greenhouse.io/artefactjobs/jobs/8931095002",
    "detail": "Prefiere Professional Machine Learning Engineer. Si ingresás sin certificación de Google Cloud, exige obtener una en dos meses y cubre el examen.",
    "certs": [
      "gml"
    ],
    "kind": "Deseable"
  },
  {
    "role": "impl",
    "company": "Lingaro",
    "title": "Adoption and Learning Lead Consultant",
    "location": "Filipinas, híbrido",
    "region": "Exterior",
    "url": "https://jobs.lever.co/lingarogroup/7067ad7f-3661-41b1-ba29-18b5b6633448",
    "detail": "Valora PL-900, PMP, Prosci o PRINCE2 para guiar a clientes en la adopción de herramientas de Microsoft y coordinar la capacitación.",
    "certs": [
      "pl900",
      "pmp"
    ],
    "kind": "Deseable"
  },
  {
    "role": "change",
    "company": "Sia",
    "title": "AI Delivery Lead",
    "location": "San Francisco, Nueva York o Seattle, EE. UU.",
    "region": "Exterior",
    "url": "https://jobs.smartrecruiters.com/Sia/744000162609104-ai-delivery-lead-",
    "detail": "Valora varias certificaciones o el compromiso de obtenerlas en 90 días. AB-731 es una de tres opciones para acreditar IA en la nube.",
    "certs": [
      "ab731"
    ],
    "kind": "Deseable"
  },
  {
    "role": "science",
    "company": "GoFundMe",
    "title": "Senior/Staff Data Scientist (Pricing)",
    "location": "Buenos Aires, Argentina, entre otras sedes",
    "region": "Argentina",
    "url": "https://job-boards.greenhouse.io/gofundme/jobs/7494744",
    "detail": "Para modelar cómo cambian las donaciones, acepta maestría o doctorado afín, o al menos seis años de experiencia relevante en empresas digitales. Pide diseñar e interpretar experimentos.",
    "certs": [],
    "kind": "Sin mención"
  },
  {
    "role": "ai",
    "company": "AspenView Technology Partners",
    "title": "AI Engineer (agents, MCP)",
    "location": "CABA o GBA, Argentina",
    "region": "Argentina",
    "url": "https://job-boards.greenhouse.io/aspenviewtech/jobs/4549778009",
    "detail": "Pide al menos tres años desarrollando software en producción, dominio de Python o TypeScript e inglés oral. Busca evidencia de una solución de IA en uso y de cómo se evaluó.",
    "certs": [],
    "kind": "Sin mención"
  },
  {
    "role": "process",
    "company": "Cardway",
    "title": "Analista de Processos e Projetos II - São Paulo/SP",
    "location": "São Paulo, Brasil",
    "region": "Otra LATAM",
    "url": "https://cardway.gupy.io/jobs/12991180",
    "detail": "Valora CAPM, PMP, PSM o Lean/Six Sigma. Pide de tres a cinco años en gestión de proyectos o procesos, experiencia mapeando circuitos de trabajo y Excel avanzado.",
    "certs": [
      "capm",
      "pmp",
      "psm"
    ],
    "kind": "Deseable"
  },
  {
    "role": "success",
    "company": "GitLab",
    "title": "Customer Success LATAM",
    "location": "Brasil o México, remoto",
    "region": "Otra LATAM",
    "url": "https://job-boards.greenhouse.io/gitlab/jobs/8931337002",
    "detail": "Busca experiencia acompañando a clientes después de la venta y capacidad para guiarlos en el uso de Git. Pide fluidez profesional en inglés, español y portugués.",
    "certs": [],
    "kind": "Sin mención"
  }
];
