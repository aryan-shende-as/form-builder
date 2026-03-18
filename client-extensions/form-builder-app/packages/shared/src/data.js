// ─────────────────────────────────────────────────────────
// FIELD TYPE PALETTE DEFINITIONS
// ─────────────────────────────────────────────────────────

export const FIELD_TYPE_DEFS = [
  // Basic
  { type: 'text',           label: 'Text Input',       icon: '📝', cat: 'Basic',      desc: 'Single-line text' },
  { type: 'marathi_name',   label: 'Marathi Name',      icon: 'म',  cat: 'Basic',      desc: 'Auto-transliterate via CDAC' },
  { type: 'number',         label: 'Number',            icon: '#',  cat: 'Basic',      desc: 'Numeric input' },
  { type: 'textarea',       label: 'Text Area',         icon: '📄', cat: 'Basic',      desc: 'Multi-line text' },
  { type: 'date',           label: 'Date',              icon: '📅', cat: 'Basic',      desc: 'Date picker DD/MM/YYYY' },
  // Validated
  { type: 'mobile',         label: 'Mobile Number',     icon: '📱', cat: 'Validated',  desc: '10 digits, starts 6–9' },
  { type: 'email',          label: 'Email',             icon: '✉',  cat: 'Validated',  desc: 'Valid email format' },
  { type: 'aadhar',         label: 'Aadhar Number',     icon: '🪪', cat: 'Validated',  desc: 'Exactly 12 digits' },
  { type: 'pincode',        label: 'Pincode',           icon: '📍', cat: 'Validated',  desc: 'Exactly 6 digits' },
  // Choice
  { type: 'select',         label: 'Dropdown',          icon: '▾',  cat: 'Choice',     desc: 'Choose one from list' },
  { type: 'radio',          label: 'Radio Buttons',     icon: '◉',  cat: 'Choice',     desc: 'Select one option' },
  { type: 'checkbox',       label: 'Checkbox',          icon: '☑',  cat: 'Choice',     desc: 'Yes/No toggle' },
  // Layout
  { type: 'section_header', label: 'Section Header',    icon: '━',  cat: 'Layout',     desc: 'Visual divider / label' },
  // Gov-specific
  { type: 'salutation',     label: 'Salutation',        icon: '👤', cat: 'Gov Fields', desc: 'Mr / Mrs / Ms / Dr / Adv' },
  { type: 'gender',         label: 'Gender',            icon: '⚥',  cat: 'Gov Fields', desc: 'Male / Female / Transgender' },
  { type: 'occupation',     label: 'Occupation',        icon: '💼', cat: 'Gov Fields', desc: 'Standard occupation list' },
  { type: 'religion',       label: 'Religion',          icon: '🙏', cat: 'Gov Fields', desc: 'Standard religion list' },
  { type: 'nationality',    label: 'Nationality',       icon: '🌐', cat: 'Gov Fields', desc: 'Default: Indian' },
  { type: 'district',       label: 'District (MH)',     icon: '🗺', cat: 'Gov Fields', desc: 'Maharashtra districts dropdown' },
  { type: 'caste',          label: 'Caste',             icon: '📋', cat: 'Gov Fields', desc: 'Caste list by SC/ST/OBC' },
  { type: 'category_auto',  label: 'Category (Auto)',   icon: '⚡', cat: 'Gov Fields', desc: 'Auto-fills from caste selection' },
  { type: 'file_upload',    label: 'File Upload',       icon: '📎', cat: 'Advanced',   desc: 'Upload document/image' },
]

export const uid = () => Math.random().toString(36).slice(2, 10)

// ─────────────────────────────────────────────────────────
// SHARED OPTION CONSTANTS (bilingual)
// ─────────────────────────────────────────────────────────
const YESNO_OPTS    = ['Yes', 'No']
const YESNO_MR      = ['होय', 'नाही']
const RELATION_OPTS = ['Self','Son','Daughter','Spouse','Brother','Sister','Father','Mother','Other']
const RELATION_MR   = ['स्वतः','मुलगा','मुलगी','जोडीदार','भाऊ','बहीण','वडील','आई','इतर']

// ─────────────────────────────────────────────────────────
// TEMPLATE HELPERS
// ─────────────────────────────────────────────────────────
const f = (type, label, required = false, extra = {}) => ({
  id: uid(), type, label, required,
  key: '', showIf: null, options: [], optionsMr: [],
  hint: '', hintMr: '', placeholder: '', placeholderMr: '', labelMr: '',
  ...extra,
})
const sec = (label, labelMr = '', extra = {}) =>
  f('section_header', label, false, { labelMr, ...extra })
const req = (type, label, extra = {}) => f(type, label, true, extra)

// ─────────────────────────────────────────────────────────
// REUSABLE FIELD BLOCKS
// ─────────────────────────────────────────────────────────

const applicantPersonal = () => [
  sec("Applicant's Details", 'अर्जदाराचे तपशील'),
  req('salutation',   'Salutation',             { key:'salutation', labelMr:'उपसर्ग' }),
  req('text',         'Full Name (English)',     { labelMr:'पूर्ण नाव (इंग्रजी)', hint:'Auto-fetched from AapleSarkar', hintMr:'AapleSarkar मधून आपोआप भरले जाते' }),
  req('marathi_name', 'Full Name (Marathi)',     { labelMr:'पूर्ण नाव (मराठी)',   hint:'Auto-converted via CDAC', hintMr:'CDAC द्वारे आपोआप रूपांतरित' }),
  req('salutation',   "Father's Salutation",    { labelMr:'वडिलांचा उपसर्ग' }),
  req('text',         "Father's Name (English)",{ labelMr:'वडिलांचे नाव (इंग्रजी)' }),
  req('marathi_name', "Father's Name (Marathi)",{ labelMr:'वडिलांचे नाव (मराठी)', hint:'Auto-converted via CDAC', hintMr:'CDAC द्वारे आपोआप रूपांतरित' }),
  f  ('date',         'Date of Birth',          false, { labelMr:'जन्म तारीख', hint:'Auto-fetched from AapleSarkar', hintMr:'AapleSarkar मधून आपोआप भरले जाते' }),
  req('number',       'Age',                    { key:'age', labelMr:'वय', hint:'Auto-calculated', hintMr:'आपोआप मोजले जाते', placeholderMr:'वय' }),
  f  ('mobile',       'Mobile Number',          false, { labelMr:'मोबाईल क्रमांक', hint:'Auto-fetched', hintMr:'आपोआप भरले जाते', placeholderMr:'मोबाईल क्र.' }),
  req('gender',       'Gender',                 { key:'gender', labelMr:'लिंग' }),
  f  ('email',        'Email ID',               false, { labelMr:'ईमेल' }),
  req('occupation',   'Occupation',             { labelMr:'व्यवसाय' }),
  f  ('aadhar',       'Aadhar No.',             false, { labelMr:'आधार क्र.', placeholderMr:'१२ अंकी आधार क्रमांक' }),
  req('nationality',  'Nationality',            { labelMr:'राष्ट्रीयत्व', placeholder:'Indian', placeholderMr:'भारतीय' }),
]

const addressBlock = (title = "Applicant's Address", titleMr = 'अर्जदाराचा पत्ता') => [
  sec(title, titleMr),
  req('text',    'Address',        { labelMr:'पत्ता',       placeholderMr:'घर क्र., रस्ता' }),
  f  ('text',    'Building',       false, { labelMr:'इमारत',    placeholderMr:'इमारतीचे नाव' }),
  f  ('text',    'Section',        false, { labelMr:'विभाग' }),
  f  ('text',    'Street',         false, { labelMr:'रस्ता' }),
  f  ('text',    'Landmark',       false, { labelMr:'खूण' }),
  req('district','District',       { labelMr:'जिल्हा' }),
  req('text',    'Taluka',         { labelMr:'तालुका',     placeholderMr:'तालुका' }),
  req('text',    'Village / City', { labelMr:'गाव / शहर', placeholderMr:'गाव किंवा शहराचे नाव' }),
  req('pincode', 'Pincode',        { labelMr:'पिनकोड',    placeholderMr:'६ अंकी पिनकोड' }),
]

const beneficiaryBlock = () => [
  // ── Relation (always visible) ───────────────────────────────────────────────
  sec('Beneficiary Relation', 'लाभार्थीचे नाते'),
  req('select', 'Relation of Beneficiary with Applicant', {
    key:'relation', labelMr:'अर्जदारासोबत लाभार्थीचे नाते',
    options: RELATION_OPTS, optionsMr: RELATION_MR,
  }),
  // ── Beneficiary personal details (hidden when relation = Self) ───────────
  sec('Beneficiary Details', 'लाभार्थीचे तपशील',
    { showIf: { refKey:'relation', op:'neq', val:'Self' } }),
  req('salutation',   'Beneficiary Salutation',             { labelMr:'उपसर्ग' }),
  req('text',         'Beneficiary Full Name (English)',    { labelMr:'पूर्ण नाव (इंग्रजी)' }),
  req('marathi_name', 'Beneficiary Full Name (Marathi)',    { labelMr:'पूर्ण नाव (मराठी)', hint:'Auto-converted via CDAC', hintMr:'CDAC द्वारे आपोआप रूपांतरित' }),
  f  ('date',         'Beneficiary Date of Birth',         false, { labelMr:'जन्म तारीख', hint:'Age must be 5–18 years', hintMr:'वय ५–१८ वर्षे असणे आवश्यक' }),
  f  ('mobile',       'Beneficiary Mobile No.',            false, { labelMr:'मोबाईल क्र.' }),
  req('gender',       'Beneficiary Gender',                { labelMr:'लिंग' }),
  f  ('aadhar',       'Beneficiary Aadhar No.',            false, { labelMr:'आधार क्र.', placeholderMr:'१२ अंकी आधार क्रमांक' }),
  req('nationality',  'Beneficiary Nationality',           { labelMr:'राष्ट्रीयत्व', placeholder:'Indian', placeholderMr:'भारतीय' }),
  req('radio', 'Present Address Same as Applicant?', {
    key:'same_address', labelMr:'अर्जदाराचा पत्ता तोच आहे का?',
    options: YESNO_OPTS, optionsMr: YESNO_MR,
  }),
  // ── Beneficiary address (only when same_address = No) ────────────────────
  sec('Beneficiary Address', 'लाभार्थीचा पत्ता',
    { showIf: { refKey:'same_address', op:'eq', val:'No' } }),
  req('text',    'Beneficiary Address',        { labelMr:'पत्ता' }),
  f  ('text',    'Beneficiary Building',       false, { labelMr:'इमारत' }),
  f  ('text',    'Beneficiary Street',         false, { labelMr:'रस्ता' }),
  req('district','Beneficiary District',       { labelMr:'जिल्हा' }),
  req('text',    'Beneficiary Taluka',         { labelMr:'तालुका' }),
  req('text',    'Beneficiary Village / City', { labelMr:'गाव / शहर' }),
  req('pincode', 'Beneficiary Pincode',        { labelMr:'पिनकोड' }),
]

const casteDetailsBlock = () => [
  sec('Beneficiary Caste / Category Details', 'लाभार्थी जात / प्रवर्ग तपशील'),
  req('caste',         'Caste',         { labelMr:'जात' }),
  req('category_auto', 'Category',      { labelMr:'प्रवर्ग', hint:'Auto-filled from caste selection', hintMr:'जात निवडल्यावर आपोआप भरले जाते' }),
  req('religion',      'Religion',      { labelMr:'धर्म' }),
  f  ('text',          'Sub Caste',     false, { labelMr:'उपजात' }),
  f  ('text',          'Mother Tongue', false, { labelMr:'मातृभाषा' }),
  f  ('text',          'Dialect',       false, { labelMr:'बोली' }),
]

// Each evidence item gets a Yes/No radio + a conditional description textarea
const docEvidenceBlock = (items) => {
  const fields = [sec('Attachments / Documentary Evidence', 'संलग्नके / कागदोपत्री पुरावे')]
  items.forEach(item => {
    const label   = typeof item === 'string' ? item : item.en
    const labelMr = typeof item === 'string' ? '' : (item.mr || '')
    const radioId = uid()
    fields.push({
      id: radioId, type: 'radio', label, labelMr, required: true,
      key: '', showIf: null, options: YESNO_OPTS, optionsMr: YESNO_MR,
      hint: '', hintMr: '', placeholder: '', placeholderMr: '',
    })
    fields.push({
      id: uid(), type: 'textarea',
      label: `${label} — Description`, labelMr: 'वर्णन (वर्णन)',
      required: false, key: '', options: [], optionsMr: [],
      hint: '', hintMr: '', placeholder: 'Brief description (max 99 chars)',
      placeholderMr: 'संक्षिप्त वर्णन (कमाल ९९ अक्षरे)',
      maxLength: 99, col_span: 'full',
      showIf: { refId: radioId, op: 'eq', val: 'Yes' },
    })
  })
  return fields
}

const agreementBlock = () => [
  sec('Agreement', 'करार'),
  req('checkbox', 'I declare that all the above information is true and correct to the best of my knowledge', {
    key: 'agreement',
    labelMr: 'मी घोषित करतो/करते की वर दिलेली सर्व माहिती माझ्या माहितीप्रमाणे सत्य आणि बरोबर आहे',
  }),
]

// Migration section — Yes/No radio controls visibility of detail fields
const migrationBlock = () => [
  sec('Migration Details', 'स्थलांतर तपशील'),
  req('radio', 'Migrated from another state?', {
    key: 'migrated', labelMr: 'दुसऱ्या राज्यातून स्थलांतरित?',
    options: YESNO_OPTS, optionsMr: YESNO_MR,
  }),
  sec('State of Origin Details', 'मूळ राज्य तपशील',
    { showIf: { refKey: 'migrated', op: 'eq', val: 'Yes' } }),
  f('text',     'State of Migration',        false, { labelMr:'स्थलांतराचे राज्य' }),
  f('district', 'Migrant District',          false, { labelMr:'जिल्हा' }),
  f('text',     'Caste / Tribe Serial No.',  false, { labelMr:'जात / जमाती अनुक्रमांक' }),
  f('date',     'Date of Migration',         false, { labelMr:'स्थलांतर तारीख' }),
  f('text',     'Prescribed Authority Name', false, { labelMr:'निर्धारित प्राधिकरण' }),
]

// ─────────────────────────────────────────────────────────
// 14 FORM TEMPLATES
// ─────────────────────────────────────────────────────────

export const FORM_TEMPLATES = [

  // 1. CASTE CERTIFICATE — SC
  {
    id: 'caste_sc', name: 'Caste Certificate — Scheduled Caste (SC)',
    nameMr: 'जात प्रमाणपत्र — अनुसूचित जाती (SC)', category: 'Caste Certificate',
    description: 'For members of Scheduled Caste communities in Maharashtra (State Government)',
    icon: '📜', color: 'blue',
    steps: [
      { id: 'caste_sc_s0', title: 'Certificate Type', titleMr: 'प्रमाणपत्राचा प्रकार',
        fields: [ sec('Certificate Selection','प्रमाणपत्र निवड'), req('select','Certificate Name',{ labelMr:'प्रमाणपत्राचे नाव', options:['Caste Certificate - SC'] }) ] },
      { id: 'caste_sc_s1', title: 'Applicant Details', titleMr: 'अर्जदाराचे तपशील',
        fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'caste_sc_s2', title: 'Beneficiary', titleMr: 'लाभार्थी',
        fields: [
          ...beneficiaryBlock(),
          ...migrationBlock(),
        ]},
      { id: 'caste_sc_s3', title: 'Caste & Documents', titleMr: 'जात व कागदपत्रे',
        fields: [
          sec("Beneficiary Father's Details",'लाभार्थी वडिलांचे तपशील'),
          req('salutation','Father Salutation',{labelMr:'उपसर्ग'}),
          req('text',"Father's Full Name (English)",{labelMr:'नाव (इंग्रजी)'}),
          req('marathi_name',"Father's Full Name (Marathi)",{labelMr:'नाव (मराठी)',hint:'Auto-converted via CDAC'}),
          req('occupation',"Father's Occupation",{labelMr:'व्यवसाय'}),
          req('gender',"Father's Gender",{labelMr:'लिंग'}),
          ...addressBlock("Father's Address",'वडिलांचा पत्ता'),
          ...casteDetailsBlock(),
          sec('Original Village / Town Details','मूळ गाव तपशील'),
          f('district','Original District',false,{labelMr:'मूळ जिल्हा'}),
          f('text','Original Taluka',false,{labelMr:'मूळ तालुका'}),
          f('text','Original Village',false,{labelMr:'मूळ गाव'}),
          f('select','Year of Leaving Village',false,{labelMr:'वर्ष',options:Array.from({length:75},(_,i)=>String(2024-i))}),
          f('text','Reason for Leaving',false,{labelMr:'कारण'}),
          ...docEvidenceBlock([
            'Evidence in support of SC Caste Claim',
            'Extract of birth register (applicant/father/relatives)',
            'Extract of Primary School Admission Register',
            'Primary School Leaving Certificate',
            'Documentary evidence of ordinary place of residence',
            'Extract of service record (father/relatives)',
            'True copy of Validity Certificate',
            'Copy of Revenue / Village Panchayat record',
            'Other relevant documentary evidence',
          ]),
          sec('Additional Information','अतिरिक्त माहिती'),
          f('text','Names of five villages where relatives reside',false,{labelMr:'नातेवाईक गावे'}),
          f('text','Names of gods / goddesses worshiped',false,{labelMr:'पूजेचे देव'}),
          req('radio','Affidavit attached (Form-2 & Form-3)',{options:['Yes','No']}),
          req('radio','Applied previously for SC certificate?',{options:['Yes','No']}),
          req('radio','Validity Certificate granted to father/relatives?',{options:['Yes','No']}),
          req('text','Reason for Application',{labelMr:'कारण'}),
          req('radio','Do you need Affidavit?',{options:['Yes','No']}),
          ...agreementBlock(),
        ]},
      { id: 'caste_sc_s4', title: 'Review & Submit', titleMr: 'पुनरावलोकन व सादर', fields: [] },
    ]
  },

  // 2. CASTE CERTIFICATE — ST
  {
    id: 'caste_st', name: 'Caste Certificate — Scheduled Tribe (ST)',
    nameMr: 'जात प्रमाणपत्र — अनुसूचित जमाती (ST)', category: 'Caste Certificate',
    description: 'For members of Scheduled Tribe communities in Maharashtra (State Government)',
    icon: '📜', color: 'green',
    steps: [
      { id: 'caste_st_s0', title: 'Certificate Type', titleMr: 'प्रमाणपत्राचा प्रकार',
        fields: [ sec('Certificate Selection'), req('select','Certificate Name',{ options:['Caste Certificate - ST'] }) ] },
      { id: 'caste_st_s1', title: 'Applicant Details', titleMr: 'अर्जदाराचे तपशील',
        fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'caste_st_s2', title: 'Beneficiary & Migration', titleMr: 'लाभार्थी व स्थलांतर',
        fields: [
          ...beneficiaryBlock(),
          ...migrationBlock(),
        ]},
      { id: 'caste_st_s3', title: 'Tribe & Documents', titleMr: 'जमाती व कागदपत्रे',
        fields: [
          sec("Beneficiary Father's Details"),
          req('salutation','Father Salutation'), req('text',"Father's Full Name (English)"),
          req('marathi_name',"Father's Full Name (Marathi)",{hint:'Auto-converted via CDAC'}),
          req('occupation',"Father's Occupation"), req('gender',"Father's Gender"),
          ...addressBlock("Father's Address"),
          ...casteDetailsBlock(),
          ...docEvidenceBlock([
            'Evidence in support of ST Tribe Claim',
            'Extract of birth register',
            'Primary School records',
            'Service record of father/relatives (Tribe mentioned)',
            'True copy of Validity Certificate',
            'Revenue / Village Panchayat record',
            'Other relevant documentary evidence',
          ]),
          req('radio','Affidavit attached (Form A-1)',{options:['Yes','No']}),
          req('radio','Applied previously for ST certificate?',{options:['Yes','No']}),
          req('text','Reason for Application'),
          ...agreementBlock(),
        ]},
      { id: 'caste_st_s4', title: 'Review & Submit', fields: [] },
    ]
  },

  // 3. CASTE CERTIFICATE — OBC / SBC / VJNT / SEBC (grouped)
  {
    id: 'caste_obc', name: 'Caste Certificate — OBC / SBC / VJNT / SEBC',
    nameMr: 'जात प्रमाणपत्र — OBC / SBC / VJNT / SEBC', category: 'Caste Certificate',
    description: 'For Other Backward Class, Special Backward Category, VJNT & SEBC communities',
    icon: '📜', color: 'orange',
    steps: [
      { id: 'obc_s0', title: 'Certificate Type', fields: [
          sec('Certificate Selection'),
          req('select','Certificate Name',{ options:['OBC','SBC (Special Backward Category)','VJNT (De-notified/Nomadic Tribes)','SEBC (Socially & Educationally Backward Class)'] }),
        ]},
      { id: 'obc_s1', title: 'Applicant Details', fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'obc_s2', title: 'Beneficiary', fields: [...beneficiaryBlock()] },
      { id: 'obc_s3', title: 'Caste & Documents', fields: [
          sec("Beneficiary Father's Details"),
          req('salutation','Father Salutation'), req('text',"Father's Full Name (English)"),
          req('marathi_name',"Father's Full Name (Marathi)",{hint:'Auto-converted via CDAC'}),
          req('occupation',"Father's Occupation"), ...addressBlock("Father's Address"),
          ...casteDetailsBlock(),
          ...docEvidenceBlock([
            'Proof of OBC / Backward class status',
            'Birth register extract',
            'School admission / leaving certificate',
            'Revenue or panchayat record',
            'Other documentary evidence',
          ]),
          req('radio','Affidavit attached',{options:['Yes','No']}),
          req('text','Reason for Application'),
          ...agreementBlock(),
        ]},
      { id: 'obc_s4', title: 'Review & Submit', fields: [] },
    ]
  },

  // 4. CASTE CERTIFICATE — CENTRAL GOVT (SC / ST / OBC)
  {
    id: 'caste_central', name: 'Caste Certificate — Central Govt. (SC / ST / OBC)',
    nameMr: 'जात प्रमाणपत्र — केंद्र सरकार (SC / ST / OBC)', category: 'Caste Certificate',
    description: 'Caste certificate for Central Government employment purposes',
    icon: '📜', color: 'purple',
    steps: [
      { id: 'central_s0', title: 'Certificate Type', fields: [
          sec('Certificate Selection'),
          req('select','Certificate Name',{ options:['Central Govt SC','Central Govt ST','Central Govt OBC'] }),
          req('select','Purpose of Certificate',{ options:['Employment','Admission','Other Government Purpose'] }),
        ]},
      { id: 'central_s1', title: 'Applicant Details', fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'central_s2', title: 'Caste & Documents', fields: [
          ...casteDetailsBlock(),
          ...docEvidenceBlock([
            'Proof of caste / community',
            'Residential proof',
            'Birth certificate',
            'School records',
            'Other evidence',
          ]),
          req('radio','Affidavit attached',{options:['Yes','No']}),
          req('text','Reason / Purpose of Application'),
          ...agreementBlock(),
        ]},
      { id: 'central_s3', title: 'Review & Submit', fields: [] },
    ]
  },

  // 5. CASTE MIGRANT CERTIFICATE
  {
    id: 'caste_migrant', name: 'Caste Migrant Certificate',
    nameMr: 'जात स्थलांतर प्रमाणपत्र', category: 'Caste Certificate',
    description: 'For caste claimants who have migrated from another state to Maharashtra',
    icon: '🚚', color: 'teal',
    steps: [
      { id: 'migrant_s0', title: 'Applicant Details', fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'migrant_s1', title: 'Migration Details', fields: [
          sec('State of Origin Details'),
          req('text','State of Origin'), req('district','Origin District'), req('text','Origin Taluka'), req('text','Origin Village'),
          req('text','Caste Serial No. in Origin State'), req('date','Date of Migration'),
          req('text','Prescribed Authority Name'),
          sec('Present Address in Maharashtra'),
          ...addressBlock('Present Maharashtra Address'),
        ]},
      { id: 'migrant_s2', title: 'Caste & Documents', fields: [
          ...casteDetailsBlock(),
          ...docEvidenceBlock([
            'Caste Certificate from state of origin',
            'Proof of migration (transfer letter / employment record)',
            'Residential proof in Maharashtra',
            'Birth certificate',
          ]),
          req('text','Reason for Migration'), ...agreementBlock(),
        ]},
      { id: 'migrant_s3', title: 'Review & Submit', fields: [] },
    ]
  },

  // 6. RESIDENCE CERTIFICATE
  {
    id: 'residence', name: 'Residence Certificate',
    nameMr: 'निवास प्रमाणपत्र', category: 'Residence',
    description: 'Proof of temporary or permanent residence in Maharashtra',
    icon: '🏠', color: 'sky',
    steps: [
      { id: 'res_s0', title: 'Applicant Details', fields: [...applicantPersonal()] },
      { id: 'res_s1', title: 'Residence Details', fields: [
          sec('Present Residence Details'),
          ...addressBlock('Present Residence Address'),
          req('number','Period of Residence (Years)',{ hint:'Total years residing at this address' }),
          req('date','Residing Since'),
          req('select','Purpose of Certificate',{ options:['Employment','Education','Ration Card','Bank Account','Property Registration','Other'] }),
          f('text','Other Purpose (if any)'),
          sec('Permanent Residence Details'),
          req('radio','Is Permanent Address same as Present Address?',{options:['Yes','No']}),
          f('text','Permanent Address (if different)'),
          f('district','Permanent District'), f('text','Permanent Taluka'), f('text','Permanent Village'),
        ]},
      { id: 'res_s2', title: 'Documents & Submit', fields: [
          ...docEvidenceBlock([
            'Ration Card (showing address)',
            'Voter ID card',
            'Electricity / Water bill',
            'Bank passbook with address',
            'School leaving certificate (address proof)',
            'Any other residential proof',
          ]),
          req('text','Reason for Application'),
          ...agreementBlock(),
        ]},
    ]
  },

  // 7. RESIDENCE IN HILLY AREA CERTIFICATE
  {
    id: 'residence_hilly', name: 'Residence in Hilly Area Certificate',
    nameMr: 'डोंगरी क्षेत्र निवास प्रमाणपत्र', category: 'Residence',
    description: 'Certificate confirming residence in a notified hilly / remote area of Maharashtra',
    icon: '⛰', color: 'green',
    steps: [
      { id: 'rh_s0', title: 'Applicant Details', fields: [...applicantPersonal()] },
      { id: 'rh_s1', title: 'Hilly Area Details', fields: [
          sec('Hilly Area Residence'),
          ...addressBlock('Hilly Area Address'),
          req('radio','Is this area notified as Hilly / Remote?',{options:['Yes','No']}),
          req('number','Years of Continuous Residence',{hint:'Minimum 5 years typically required'}),
          req('date','Residing Since'),
          req('select','Purpose of Certificate',{options:['Scholarship','Education Admission','Employment','Land Records','Other']}),
        ]},
      { id: 'rh_s2', title: 'Documents & Submit', fields: [
          ...docEvidenceBlock([
            'Ration Card / Voter ID',
            'School / College records from hilly area',
            'Property tax receipt from Gram Panchayat',
            'Other proof of residence in hilly area',
          ]),
          req('text','Reason for Application'), ...agreementBlock(),
        ]},
    ]
  },

  // 8. SOLVENCY CERTIFICATE
  {
    id: 'solvency', name: 'Solvency Certificate',
    nameMr: 'सोल्वन्सी / आर्थिक सुदृढता प्रमाणपत्र', category: 'Income & Property',
    description: 'Certificate of financial solvency / net worth for contracts, tenders, or legal surety',
    icon: '💰', color: 'yellow',
    steps: [
      { id: 'sol_s0', title: 'Applicant Details', fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'sol_s1', title: 'Property & Assets', fields: [
          sec('Immovable Property Details'),
          req('text','Survey / Gut Number',{labelMr:'सर्वे / गट नंबर'}),
          req('text','Village / City of Property',{labelMr:'गाव / शहर'}),
          req('district','District of Property',{labelMr:'जिल्हा'}),
          req('text','Taluka of Property',{labelMr:'तालुका'}),
          req('select','Type of Property',{labelMr:'मालमत्ता प्रकार',options:['Agricultural Land','Residential Plot','Commercial Property','Residential Building','Other']}),
          req('number','Total Area (in sq. m or acres)',{labelMr:'एकूण क्षेत्रफळ'}),
          req('number','Market Value (Rs.)',{labelMr:'बाजारमूल्य',hint:'As per current government valuation'}),
          sec('Movable Property / Bank Details'),
          f('number','Bank Balance (Rs.)',false,{labelMr:'बँक शिल्लक'}),
          f('text','Bank Name & Branch',false,{labelMr:'बँक नाव'}),
          f('number','Fixed Deposits / Investments (Rs.)',false,{labelMr:'गुंतवणूक'}),
          req('number','Total Solvency Amount Declared (Rs.)',{hint:'Sum of all assets declared'}),
          req('select','Purpose of Solvency Certificate',{options:['Government Tender','Court Surety / Bail','Bank Loan','Contract Agreement','Other']}),
        ]},
      { id: 'sol_s2', title: 'Documents & Submit', fields: [
          ...docEvidenceBlock([
            '7/12 extract (Satbara Utara) of land',
            'Property tax receipt',
            'Bank statement (last 3 months)',
            'Valuation certificate from approved valuer',
            'Other property proof',
          ]),
          req('text','Reason / Purpose of Application'), ...agreementBlock(),
        ]},
    ]
  },

  // 9. FARMER CERTIFICATE
  {
    id: 'farmer', name: 'Farmer Certificate',
    nameMr: 'शेतकरी प्रमाणपत्र', category: 'Income & Property',
    description: 'Certificate confirming agricultural farmer status in Maharashtra',
    icon: '🌾', color: 'lime',
    steps: [
      { id: 'farm_s0', title: 'Applicant Details', fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'farm_s1', title: 'Agricultural Land Details', fields: [
          sec('Land Ownership Details'),
          req('text','Survey / Gut Number',{hint:'From 7/12 extract'}),
          req('district','District of Land'), req('text','Taluka'), req('text','Village'),
          req('number','Total Agricultural Land (in acres/hectares)'),
          req('select','Land Type',{options:['Irrigated','Rainfed / Dry','Both Irrigated and Rainfed']}),
          req('select','Water Source',{options:['Well / Borewell','Canal','Dam / Reservoir','Rain-fed Only','Other']}),
          req('select','Primary Crop',{options:['Rice','Wheat','Jowar','Bajra','Cotton','Sugarcane','Soybean','Onion','Other']}),
          f('text','Other Crops Grown'),
          req('radio','Is applicant the primary cultivator?',{options:['Yes','No']}),
          req('select','Purpose of Certificate',{options:['Government Scheme','Subsidy','Bank Loan','Scholarship','Kisan Credit Card','Other']}),
        ]},
      { id: 'farm_s2', title: 'Documents & Submit', fields: [
          ...docEvidenceBlock([
            '7/12 extract (Satbara Utara)',
            '8-A extract (Aath A)',
            'Village Form 6 (Ferfar)',
            'Ration card with land entry',
            'Other agricultural document',
          ]),
          req('text','Reason for Application'), ...agreementBlock(),
        ]},
    ]
  },

  // 10. LANDLESS LABOUR CERTIFICATE
  {
    id: 'landless', name: 'Landless Labour Certificate',
    nameMr: 'भूमिहीन शेतमजूर प्रमाणपत्र', category: 'Income & Property',
    description: 'Certificate for agricultural labourers with no land ownership',
    icon: '👷', color: 'orange',
    steps: [
      { id: 'll_s0', title: 'Applicant Details', fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'll_s1', title: 'Labour & Income Details', fields: [
          sec('Employment Details'),
          req('radio','Does applicant or family own any agricultural land?',{options:['Yes','No'],hint:'Must be No to qualify'}),
          req('radio','Primary occupation: Agricultural Labour?',{options:['Yes','No']}),
          req('number','Annual Household Income (Rs.)'),
          req('select','Type of Labour Work',{options:['Crop Cultivation Labour','Harvesting / Threshing Labour','Plantation Labour','Other Agricultural Labour']}),
          req('text','Name of Employer / Landlord (if any)'),
          req('text','Village / Area of Work'),
          req('district','District of Work'), req('text','Taluka of Work'),
          req('select','Purpose of Certificate',{options:['Government Scheme','Housing Scheme','Scholarship','Loan Waiver','MGNREGA','Other']}),
        ]},
      { id: 'll_s2', title: 'Documents & Submit', fields: [
          ...docEvidenceBlock([
            'Ration Card (confirming landless status)',
            'Income certificate (Tahsildar)',
            'Panchayat certificate confirming landless labour',
            'MGNREGA job card (if applicable)',
            'Other supporting document',
          ]),
          req('text','Reason for Application'), ...agreementBlock(),
        ]},
    ]
  },

  // 11. SMALL LAND HOLDER (ALPABHUDHARAK) CERTIFICATE
  {
    id: 'small_land', name: 'Small Land Holder Certificate (Alpabhudharak)',
    nameMr: 'अल्पभूधारक प्रमाणपत्र', category: 'Income & Property',
    description: 'Certificate for marginal / small farmers holding land below the prescribed threshold',
    icon: '🌱', color: 'emerald',
    steps: [
      { id: 'sl_s0', title: 'Applicant Details', fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'sl_s1', title: 'Land Details', fields: [
          sec('Small Land Holding Details'),
          req('text','Survey / Gut Number'), req('district','District'), req('text','Taluka'), req('text','Village'),
          req('number','Total Land Held (in acres)',{hint:'Must be ≤ 2.5 acres (1 hectare) for marginal; ≤ 5 acres for small'}),
          req('select','Land Classification',{options:['Marginal Farmer (below 1 hectare)','Small Farmer (1–2 hectare)','Other']}),
          req('select','Irrigation Status',{options:['Irrigated','Rainfed','Partly Irrigated']}),
          req('number','Annual Agricultural Income (Rs.)'),
          req('select','Purpose of Certificate',{options:['Agricultural Subsidy','Crop Insurance','Kisan Credit Card','Government Scheme','Other']}),
        ]},
      { id: 'sl_s2', title: 'Documents & Submit', fields: [
          ...docEvidenceBlock([
            '7/12 extract showing land holding',
            '8-A extract',
            'Income certificate',
            'Other document confirming small holding',
          ]),
          req('text','Reason for Application'), ...agreementBlock(),
        ]},
    ]
  },

  // 12. NON CREAMY LAYER CERTIFICATE
  {
    id: 'ncl', name: 'Non Creamy Layer Certificate',
    nameMr: 'नॉन क्रिमी लेयर प्रमाणपत्र', category: 'OBC / NCL',
    description: 'Certificate confirming that OBC applicant does not belong to the creamy layer',
    icon: '📃', color: 'indigo',
    steps: [
      { id: 'ncl_s0', title: 'Applicant Details', fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'ncl_s1', title: "Father's Income & Service Details", fields: [
          sec("Father's Employment Details"),
          req('text',"Father's Full Name"),
          req('select',"Father's Service Category",{options:['Group A','Group B','Group C','Group D','Private Sector','Self-Employed','Retired','Deceased','Not Applicable']}),
          req('select',"Father's Current Status",{options:['In Service','Retired','Deceased','Unemployed']}),
          req('number',"Father's Annual Income (Rs.)",{hint:'Include all sources. NCL threshold: ₹8 lakhs per annum'}),
          sec("Mother's Details"),
          req('text',"Mother's Full Name"), req('text',"Mother's Occupation"),
          req('number',"Mother's Annual Income (Rs.)"),
          sec('Combined Income'),
          req('number','Total Annual Household Income (Rs.)',{hint:'Must be below ₹8 lakh for NCL status'}),
          req('select','Purpose of Certificate',{options:['OBC Reservation for Education','OBC Reservation for Employment','Government Scheme','Other']}),
        ]},
      { id: 'ncl_s2', title: 'Caste & Documents', fields: [
          ...casteDetailsBlock(),
          ...docEvidenceBlock([
            "Father's Income / Salary certificate",
            "Father's service record (if Govt. employee)",
            'Income Tax Returns / Form-16',
            'Caste certificate (OBC)',
            'Previous NCL certificate (if renewal)',
          ]),
          req('text','Reason for Application'), ...agreementBlock(),
        ]},
      { id: 'ncl_s3', title: 'Review & Submit', fields: [] },
    ]
  },

  // 13. NON CREAMY LAYER CERTIFICATE — RENEWAL
  {
    id: 'ncl_renewal', name: 'Non Creamy Layer Certificate — Renewal',
    nameMr: 'नॉन क्रिमी लेयर प्रमाणपत्र — नूतनीकरण', category: 'OBC / NCL',
    description: 'Renewal of an existing Non Creamy Layer certificate',
    icon: '🔄', color: 'violet',
    steps: [
      { id: 'nclr_s0', title: 'Applicant Details', fields: [...applicantPersonal(), ...addressBlock()] },
      { id: 'nclr_s1', title: 'Previous Certificate & Income', fields: [
          sec('Previous NCL Certificate Details'),
          req('text','Previous Certificate Number'), req('date','Previous Certificate Date'),
          req('date','Previous Certificate Expiry Date'), req('text','Issued By (Office Name)'),
          sec("Current Income Declaration"),
          req('number','Current Annual Household Income (Rs.)',{hint:'All sources combined. Must be below ₹8 lakh'}),
          req('radio','Has income changed since last certificate?',{options:['Yes','No']}),
          f('number','Previous declared income (Rs.)'),
          req('select','Purpose of Renewal',{options:['Education Admission','Employment','Government Scheme','Other']}),
        ]},
      { id: 'nclr_s2', title: 'Documents & Submit', fields: [
          ...docEvidenceBlock([
            'Copy of expired / previous NCL certificate',
            'Current income certificate (Tahsildar)',
            'Latest salary slip / Form-16',
            'Caste certificate (OBC)',
            'Other supporting document',
          ]),
          req('text','Reason for Renewal'), ...agreementBlock(),
        ]},
    ]
  },

  // 14. CERTIFIED COPY (GENERAL)
  {
    id: 'cert_copy', name: 'Certified Copy of Revenue Record',
    nameMr: 'महसूल अभिलेखाची प्रमाणित प्रत', category: 'Certified Copy',
    description: 'Certified copy of land / revenue records (7/12, 8-A, mutation entries, etc.)',
    icon: '🗂', color: 'rose',
    steps: [
      { id: 'cc_s0', title: 'Applicant Details', fields: [
          ...applicantPersonal(),
          sec('Contact Address'),
          req('text','Address for correspondence'), req('district','District'), req('text','Taluka'), req('text','Village / City'), req('pincode','Pincode'),
        ]},
      { id: 'cc_s1', title: 'Record Details', fields: [
          sec('Revenue Record Information'),
          req('select','Type of Record Required',{options:['7/12 Extract (Satbara Utara)','8-A Extract','Mutation Register (Ferfar)','Village Form 6','Village Map','Other Revenue Record']}),
          req('text','Survey / Gut / Block Number'),
          req('district','District of Land / Record'),
          req('text','Taluka of Land / Record'),
          req('text','Village of Land / Record'),
          req('number','Year of Record',{hint:'e.g. 2023-24'}),
          req('number','Number of Certified Copies Required'),
          req('select','Issuing Office',{options:['Tehsildar Office','Sub-Divisional Officer (SDO) Office','Collector Office','Land Records Office']}),
          req('select','Purpose of Certified Copy',{options:['Loan / Mortgage','Court Case','Property Sale / Purchase','Government Scheme','Mutation','Other']}),
          f('text','Additional Details / Remarks'),
        ]},
      { id: 'cc_s2', title: 'Documents & Submit', fields: [
          ...docEvidenceBlock([
            'Proof of ownership / relationship to land',
            'Previous copy of the record (if available)',
            'Court order (if copy required for litigation)',
            'Other supporting document',
          ]),
          req('text','Reason for Application'), ...agreementBlock(),
        ]},
    ]
  },

]

// ─────────────────────────────────────────────────────────
// REFERENCE DATA FOR FIELD RENDERING
// ─────────────────────────────────────────────────────────
export const MH_DISTRICTS = [
  'Mumbai City','Mumbai Suburban','Thane','Raigad','Ratnagiri','Sindhudurg',
  'Nashik','Dhule','Nandurbar','Jalgaon',
  'Aurangabad','Jalna','Beed','Latur','Osmanabad','Nanded','Hingoli','Parbhani',
  'Solapur','Pune','Satara','Sangli','Kolhapur','Ahmednagar',
  'Nagpur','Wardha','Yavatmal','Amravati','Akola','Washim','Buldhana',
  'Chandrapur','Gadchiroli','Gondia','Bhandara',
]
export const SALUTATIONS  = ['Mr.','Mrs.','Ms.','Dr.','Adv.','Prof.']
export const GENDERS       = ['Male','Female','Transgender']
export const OCCUPATIONS   = ['Agriculture','Service (Govt.)','Service (Private)','Business','Daily Labour','Student','Housewife','Retired','Other']
export const RELIGIONS     = ['Hindu','Buddhist','Muslim','Christian','Sikh','Jain','Parsi','Other']
export const SC_CASTES     = ['Chambhar','Dhor','Garoda','Holaya','Kaikadi','Mahar','Mang/Matang','Mehtar/Bhangi','Nandiwale','Ramoshi','Turi','Vankar','Wadar','Other SC']
export const ADMIN_PIN     = '1234'

export const CATEGORY_COLORS = {
  'Caste Certificate': 'bg-blue-100 text-blue-800',
  'Residence':         'bg-sky-100 text-sky-800',
  'Income & Property': 'bg-amber-100 text-amber-800',
  'OBC / NCL':         'bg-indigo-100 text-indigo-800',
  'Certified Copy':    'bg-rose-100 text-rose-800',
}

// ─────────────────────────────────────────────────────────
// MARATHI REFERENCE DATA (parallel arrays matching English)
// ─────────────────────────────────────────────────────────
export const MH_DISTRICTS_MR = [
  'मुंबई शहर','मुंबई उपनगर','ठाणे','रायगड','रत्नागिरी','सिंधुदुर्ग',
  'नाशिक','धुळे','नंदुरबार','जळगाव',
  'औरंगाबाद','जालना','बीड','लातूर','उस्मानाबाद','नांदेड','हिंगोली','परभणी',
  'सोलापूर','पुणे','सातारा','सांगली','कोल्हापूर','अहमदनगर',
  'नागपूर','वर्धा','यवतमाळ','अमरावती','अकोला','वाशीम','बुलढाणा',
  'चंद्रपूर','गडचिरोली','गोंदिया','भंडारा',
]
export const SALUTATIONS_MR  = ['श्री.','श्रीमती.','कु.','डॉ.','अॅड.','प्रा.']
export const GENDERS_MR      = ['पुरुष','स्त्री','तृतीयपंथी']
export const OCCUPATIONS_MR  = ['शेती','शासकीय सेवा','खाजगी सेवा','व्यापार / व्यवसाय','दैनंदिन मजुरी','विद्यार्थी','गृहिणी','निवृत्त','इतर']
export const RELIGIONS_MR    = ['हिंदू','बौद्ध','मुस्लिम','ख्रिश्चन','शीख','जैन','पारशी','इतर']
export const SC_CASTES_MR    = ['चांभार','ढोर','गारोडा','होलाया','कैकाडी','महार','मांग/मातंग','मेहतर/भंगी','नंदीवाले','रामोशी','तुरी','वणकर','वाडार','इतर SC']
