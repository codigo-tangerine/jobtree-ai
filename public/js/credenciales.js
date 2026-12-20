'use strict';
const exams={
  "pmp": {
    "name": "Project Management Professional (PMP)",
    "issuer": "Project Management Institute (PMI)",
    "delivery": "Certificado sin plazo de emisión informado. Credly envía la invitación a la insignia entre 1 y 2 días hábiles después de obtener la certificación.",
    "validation": "https://www.pmi.org/certifications/certification-resources/registry/",
    "sourceExtra": "https://www.pmi.org/certifications/certification-resources/digital-badges",
    "url": "https://www.pmi.org/certifications/project-management-pmp",
    "price": "Referencia de PMI de USD 655 o USD 405 con membresía. Confirmá el importe para Argentina.",
    "exam": "180 preguntas en 240 min.",
    "requirements": "Dirección de proyectos en los últimos 10 años, sin duplicar meses. Secundario, 60 meses. Título terciario corto reconocido, 48 meses. Grado o superior, 36. Grado o posgrado acreditado por GAC, 24. Verificá equivalencias con PMI. Además, 35 h de formación elegible o CAPM activa. Desde el 1/12/2026 las clases en vivo requieren proveedor o programa académico habilitado por PMI. La formación a demanda requiere evaluación final.",
    "language": "Español e inglés, entre 15 idiomas.",
    "validity": "3 años. Para renovar se requieren 60 unidades de desarrollo profesional (PDU). La renovación tiene costo.",
    "links": [
      {
        "label": "Requisitos y equivalencias · págs. 13–15",
        "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/new-pmp-examination-content-outline-2026.pdf?rev=b618cf45573e4276a54151e7636c97bf#page=13"
      },
      {
        "label": "Proveedores autorizados por PMI",
        "url": "https://atp.pmi.org/provider-directory"
      },
      {
        "label": "Renovación y PDU",
        "url": "https://www.pmi.org/certifications/certification-resources/maintain"
      }
    ]
  },
  "capm": {
    "name": "Certified Associate in Project Management (CAPM)",
    "issuer": "Project Management Institute (PMI)",
    "delivery": "Certificado sin plazo de emisión informado. Credly envía la invitación a la insignia entre 1 y 2 días hábiles después de obtener la certificación.",
    "validation": "https://www.pmi.org/certifications/certification-resources/registry/",
    "sourceExtra": "https://www.pmi.org/certifications/certification-resources/digital-badges",
    "url": "https://www.pmi.org/certifications/certified-associate-capm",
    "price": "Referencia de PMI de USD 300 o USD 225 con membresía. Confirmá el importe para Argentina.",
    "exam": "150 preguntas en 180 min.",
    "requirements": "18 años cumplidos, secundario completo o equivalente y 23 h de formación en gestión de proyectos antes del examen. Sin experiencia laboral obligatoria.",
    "language": "Español e inglés, entre otros idiomas.",
    "validity": "3 años. Para renovar se requieren 15 unidades de desarrollo profesional (PDU). La renovación tiene costo.",
    "links": [
      {
        "label": "Renovación y PDU",
        "url": "https://www.pmi.org/certifications/certification-resources/maintain"
      }
    ]
  },
  "psm": {
    "name": "Professional Scrum Master I (PSM I)",
    "issuer": "Scrum.org",
    "price": "USD 200 por intento.",
    "exam": "80 preguntas en 60 min. Se aprueba con el 85 %.",
    "language": "Inglés, japonés y chino simplificado (en Scrum.org.cn). Sin versión oficial en español.",
    "validity": "De por vida, sin renovación.",
    "delivery": "PDF disponible en tu perfil de Scrum.org al aprobar.",
    "validation": "https://www.scrum.org/certification-list",
    "sourceExtra": "https://www.scrum.org/support/where-can-i-find-list-people-who-hold-scrumorg-certifications",
    "url": "https://www.scrum.org/assessments/professional-scrum-master-i-certification",
    "requirements": "Podés rendir sin curso obligatorio. Se evalúan los fundamentos de Scrum y su aplicación en equipos.",
    "links": [
      {
        "label": "Práctica gratuita · 30 preguntas",
        "url": "https://www.scrum.org/open-assessments/scrum-open"
      },
      {
        "label": "Cómo usar la traducción permitida",
        "url": "https://www.scrum.org/support/using-google-translate-chrome-take-assessments"
      }
    ]
  },
  "pspo": {
    "name": "Professional Scrum Product Owner I (PSPO I)",
    "issuer": "Scrum.org",
    "price": "USD 200 por intento.",
    "exam": "80 preguntas en 60 min. Se aprueba con el 85 %.",
    "language": "Inglés, japonés y chino simplificado (en Scrum.org.cn). Sin versión oficial en español.",
    "validity": "De por vida, sin renovación.",
    "delivery": "PDF disponible en tu perfil de Scrum.org al aprobar.",
    "validation": "https://www.scrum.org/certification-list",
    "sourceExtra": "https://www.scrum.org/support/where-can-i-find-list-people-who-hold-scrumorg-certifications",
    "url": "https://www.scrum.org/assessments/professional-scrum-product-owner-i-certification",
    "requirements": "Podés rendir sin curso obligatorio. Se evalúan Scrum y la capacidad de generar y entregar valor con un producto.",
    "links": [
      {
        "label": "Práctica gratuita · 15 preguntas",
        "url": "https://www.scrum.org/open-assessments/product-owner-open"
      },
      {
        "label": "Cómo usar la traducción permitida",
        "url": "https://www.scrum.org/support/using-google-translate-chrome-take-assessments"
      }
    ]
  }
};

// Importes de referencia sin impuestos o membresías. null significa que hay que cotizar.
const msCredentials='https://learn.microsoft.com/es-es/credentials/';
function microsoftExam(code,name,slug,exam,requirements,validity){
  return {name:code+' · '+name,issuer:'Microsoft',url:msCredentials+'certifications/'+slug+'/',
    price:'Depende del país donde rindas. Consultá el valor local antes de reservar.',exam,requirements,validity,
    language:'Disponible en español e inglés, entre otros idiomas.',
    delivery:'Resultado habitual al finalizar. Puede tardar hasta 24 h en aparecer en el perfil. Sin plazo de emisión garantizado.',
    validation:msCredentials+'certifications/view-use-share-certificates-badges',
    sourceExtra:msCredentials+'certifications/certification-process-overview',
    links:[{label:'Guía oficial de estudio',url:msCredentials+'certifications/resources/study-guides/'+code.toLowerCase()},
      {label:'Vigencia',url:msCredentials+'support/credential-expiration-policy'}]};
}
function googleExam(name,slug,experience){
  return {name,issuer:'Google Cloud',url:'https://cloud.google.com/learn/certification/'+slug+'?hl=es',
    price:'USD 200 más impuestos si corresponden.',exam:'Examen estándar de 120 min.',language:'Inglés o japonés.',
    requirements:'Sin prerrequisitos formales. Se sugieren al menos 3 años en el sector, incluido 1 año o más '+experience+' en Google Cloud.',
    delivery:'Resultado provisional al finalizar y confirmación oficial en 7 a 10 días según Google Cloud.',
    validity:'2 años.',validation:'https://cloud.google.com/learn/training/credentials',
    sourceExtra:'https://support.google.com/cloud-certification/answer/9438208?hl=ES'};
}
const foundational='Sin vencimiento según la política de certificaciones Fundamentals.';
Object.assign(exams,{
  csm:{name:'Certified ScrumMaster (CSM)',issuer:'Scrum Alliance',
    url:'https://support.scrumalliance.org/hc/en-us/articles/360021652471-How-to-earn-the-Certified-ScrumMaster-CSM-certification',
    price:'El precio del curso depende del proveedor. Incluye dos intentos dentro del plazo inicial de 90 días.',
    exam:'50 preguntas en 60 min.',language:'Disponible en español. Verificá también el idioma del curso.',
    requirements:'Curso en vivo autorizado de alrededor de 16 h, habitualmente en dos días, antes de rendir. Sumá ese tiempo al repaso personal.',
    validity:'2 años. Renovación con formación continua y arancel.',delivery:'Tras aprobar, aceptá el acuerdo en tu perfil. Sin plazo de emisión confirmado.',
    validation:'https://support.scrumalliance.org/hc/en-us/articles/7482334445595-How-to-verify-a-Scrum-Alliance-member-s-certification-for-background-checks',
    sourceExtra:'https://support.scrumalliance.org/hc/en-us/articles/208753776-What-to-expect-from-the-Certified-ScrumMaster-CSM-test'},
  pl300:microsoftExam('PL-300','Power BI Data Analyst Associate','data-analyst-associate','100 min.','Conviene manejar Power Query, DAX, modelado y visualización.','12 meses. Podés renovar con una evaluación gratuita en Microsoft Learn.'),
  pl900:microsoftExam('PL-900','Power Platform Fundamentals','power-platform-fundamentals','45 min.','Nivel inicial. Repasá qué problemas de negocio resuelven las herramientas de Power Platform.',foundational),
  az900:microsoftExam('AZ-900','Azure Fundamentals','azure-fundamentals','45 min.','Nivel inicial. Conviene manejar nociones de tecnología y servicios en la nube.',foundational),
  ab731:microsoftExam('AB-731','Líder de transformación de IA','ai-transformation-leader','45 min.','Orientada a responsables de negocio que evalúan usos de la IA y dirigen su adopción.','Consultá la política vigente del emisor para este examen.'),
  saa:{name:'AWS Certified Solutions Architect – Associate',issuer:'Amazon Web Services',
    price:'USD 150 antes de impuestos.',exam:'65 preguntas en 130 min.',language:'Disponible en español, inglés y otros idiomas.',
    requirements:'AWS recomienda al menos un año de experiencia diseñando soluciones en su plataforma.',
    validity:'3 años.',delivery:'El resultado puede tardar hasta 5 días hábiles. Sumá el tiempo necesario para recibir la insignia.',
    url:'https://aws.amazon.com/es/certification/certified-solutions-architect-associate/',
    validation:'https://aws.amazon.com/es/certification/certification-digital-badges/',sourceExtra:'https://aws.amazon.com/es/certification/faqs/'},
  gde:googleExam('Professional Data Engineer','data-engineer','diseñando y gestionando soluciones de datos'),
  gml:googleExam('Professional Machine Learning Engineer','machine-learning-engineer','diseñando y gestionando soluciones de aprendizaje automático')
});
// El último número es una reserva editable de horas de repaso personal.
// No incluye capacitación obligatoria, espera, examen ni experiencia previa.
const examPlan={
  pmp:['PMP',655,60],capm:['CAPM',300,32],psm:['PSM I',200,16],pspo:['PSPO I',200,16],
  csm:['CSM',null,6],pl300:['PL-300',null,30],pl900:['PL-900',null,10],az900:['AZ-900',null,12],
  ab731:['AB-731',null,15],saa:['AWS SAA',150,40],gde:['Google Data Engineer',200,45],gml:['Google ML Engineer',200,50]
};
for(const [key,[code,usd,hours]] of Object.entries(examPlan)) Object.assign(exams[key],{code,usd,hours});


const formalCourse={
  "pmp": {
    "label": "Curso oficial de PMI a tu ritmo · 35 h · Español LATAM · Pago",
    "url": "https://www.pmi.org/shop/p-/elearning/project-management-professional-pmp-exam-prep-course-spanish-latam/el320"
  },
  "capm": {
    "label": "Curso oficial de PMI a tu ritmo · 23 h · Español LATAM · Pago",
    "url": "https://www.pmi.org/shop/p-/elearning/certified-associate-in-project-management-capm-exam-prep-course-spanish/el187"
  },
  "csm": {
    "label": "Buscar cursos CSM en vivo en Scrum Alliance · Pago",
    "url": "https://www.scrumalliance.org/courses/search?ctyp=Csm"
  }
}
;
