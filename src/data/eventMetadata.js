// Display labels for movement and region tags, plus the per-event metadata
// behind search scopes, detail tags, and related events.

export const MOVEMENT_LABELS = {
  maroon_resistance: 'Maroon resistance',
  black_literature: 'Black literary history',
  abolition: 'Abolition',
  anti_lynching: 'Anti-lynching activism',
  school_desegregation: 'School desegregation',
  civil_rights: 'Civil rights',
  labor_rights: 'Labor rights',
  indigenous_sovereignty: 'Indigenous sovereignty',
  black_feminism: 'Black feminism',
  indigenous_rights: 'Indigenous rights',
  public_health: 'Public health',
  disability_rights: 'Disability rights',
  environmental_justice: 'Environmental justice',
  survivor_justice: 'Survivor justice',
  language_revitalization: 'Language revitalization'
}

export const REGION_LABELS = {
  caribbean: 'Caribbean',
  north_america: 'North America',
  latin_america: 'Latin America',
  africa: 'Africa'
}

export const EVENT_METADATA = {
  1: {
    people: ['Nanny of the Maroons'],
    places: ['Jamaica'],
    movements: ['maroon_resistance', 'indigenous_sovereignty'],
    regions: ['caribbean'],
    influencedBy: []
  },
  2: {
    people: ['Phillis Wheatley'],
    places: ['Boston', 'United States'],
    movements: ['black_literature', 'abolition'],
    regions: ['north_america'],
    influencedBy: []
  },
  3: {
    people: ['Mary Prince'],
    places: ['Bermuda', 'Caribbean'],
    movements: ['abolition'],
    regions: ['caribbean'],
    influencedBy: [1]
  },
  4: {
    people: ['Frederick Douglass'],
    places: ['United States'],
    movements: ['abolition'],
    regions: ['north_america'],
    influencedBy: [2, 3]
  },
  5: {
    people: ['Sojourner Truth'],
    places: ['United States'],
    movements: ['abolition', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [4]
  },
  6: {
    people: ['Harriet Tubman'],
    places: ['United States'],
    movements: ['abolition', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [4, 5]
  },
  7: {
    people: ['Susan La Flesche Picotte'],
    places: ['Nebraska', 'United States'],
    movements: ['public_health', 'indigenous_sovereignty'],
    regions: ['north_america'],
    influencedBy: [6]
  },
  8: {
    people: ['Ida B. Wells'],
    places: ['United States'],
    movements: ['anti_lynching', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [4, 5]
  },
  9: {
    people: ['Yuri Kochiyama'],
    places: ['United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [8]
  },
  10: {
    people: ['Zora Neale Hurston'],
    places: ['United States'],
    movements: ['black_literature', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [2]
  },
  11: {
    people: ['Mendez family'],
    places: ['California', 'United States'],
    movements: ['school_desegregation', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [4]
  },
  12: {
    people: ['Claudette Colvin'],
    places: ['Alabama', 'United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [8, 11]
  },
  13: {
    people: ['Dolores Huerta'],
    places: ['California', 'United States'],
    movements: ['labor_rights', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [12]
  },
  14: {
    people: ['Nina Simone'],
    places: ['United States'],
    movements: ['civil_rights', 'black_literature'],
    regions: ['north_america'],
    influencedBy: [8, 12]
  },
  15: {
    people: ['American Indian Movement'],
    places: ['United States'],
    movements: ['indigenous_sovereignty', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [7]
  },
  16: {
    people: ['Combahee River Collective'],
    places: ['United States'],
    movements: ['black_feminism', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [5, 14]
  },
  17: {
    people: ['Rigoberta Menchu'],
    places: ['Guatemala'],
    movements: ['indigenous_rights', 'civil_rights'],
    regions: ['latin_america'],
    influencedBy: [15]
  },
  18: {
    people: ['Flossie Wong-Staal'],
    places: ['United States'],
    movements: ['public_health'],
    regions: ['north_america'],
    influencedBy: [7]
  },
  19: {
    people: ['Disability Rights Movement'],
    places: ['United States'],
    movements: ['disability_rights', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [12, 13]
  },
  20: {
    people: ['Wangari Maathai'],
    places: ['Kenya'],
    movements: ['environmental_justice', 'civil_rights'],
    regions: ['africa'],
    influencedBy: [16]
  },
  21: {
    people: ['Tarana Burke'],
    places: ['United States'],
    movements: ['survivor_justice', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [16, 19]
  },
  22: {
    people: ['Land Back organizers'],
    places: ['North America'],
    movements: ['language_revitalization', 'indigenous_sovereignty'],
    regions: ['north_america'],
    influencedBy: [15, 17]
  },
  23: {
    people: ['Zora Neale Hurston'],
    places: ['United States'],
    movements: ['black_literature', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [10]
  },
  24: {
    people: ['Mendez family'],
    places: ['California', 'United States'],
    movements: ['school_desegregation', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [11, 4]
  },
  25: {
    people: ['Harry Hay', 'Mattachine Society'],
    places: ['United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: []
  },
  26: {
    people: ['Henrietta Lacks'],
    places: ['United States'],
    movements: ['public_health'],
    regions: ['north_america'],
    influencedBy: [7]
  },
  27: {
    people: ['Claudette Colvin'],
    places: ['Alabama', 'United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [12, 8]
  },
  28: {
    people: ['Rosa Parks'],
    places: ['Alabama', 'United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [27, 8]
  },
  29: {
    people: ['Greensboro Four'],
    places: ['North Carolina', 'United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [28]
  },
  30: {
    people: ['Dolores Huerta'],
    places: ['California', 'United States'],
    movements: ['labor_rights', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [13]
  },
  31: {
    people: ['Ed Roberts'],
    places: ['California', 'United States'],
    movements: ['disability_rights'],
    regions: ['north_america'],
    influencedBy: []
  },
  32: {
    people: [],
    places: ['United States'],
    movements: ['labor_rights'],
    regions: ['north_america'],
    influencedBy: [13]
  },
  33: {
    people: ['Nina Simone'],
    places: ['United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [14, 28]
  },
  34: {
    people: [],
    places: ['United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [12, 28, 29]
  },
  35: {
    people: ['Larry Itliong', 'Dolores Huerta'],
    places: ['California', 'United States'],
    movements: ['labor_rights'],
    regions: ['north_america'],
    influencedBy: [30, 13]
  },
  36: {
    people: ['Huey Newton', 'Bobby Seale'],
    places: ['California', 'United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [29, 34]
  },
  37: {
    people: ['American Indian Movement'],
    places: ['United States'],
    movements: ['indigenous_sovereignty', 'indigenous_rights'],
    regions: ['north_america'],
    influencedBy: [15, 7]
  },
  38: {
    people: [],
    places: ['New York', 'United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [25]
  },
  39: {
    people: [],
    places: ['United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [32]
  },
  40: {
    people: ['American Indian Movement'],
    places: ['Washington, D.C.', 'United States'],
    movements: ['indigenous_sovereignty', 'treaty rights'],
    regions: ['north_america'],
    influencedBy: [37, 15]
  },
  41: {
    people: [],
    places: ['United States'],
    movements: ['public_health'],
    regions: ['north_america'],
    influencedBy: [38, 25]
  },
  42: {
    people: ['American Indian Movement', 'Oglala Lakota'],
    places: ['South Dakota', 'United States'],
    movements: ['indigenous_sovereignty'],
    regions: ['north_america'],
    influencedBy: [37, 40]
  },
  43: {
    people: ['Combahee River Collective'],
    places: ['United States'],
    movements: ['black_feminism', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [16, 5]
  },
  44: {
    people: ['Disability Rights Movement'],
    places: ['San Francisco', 'United States'],
    movements: ['disability_rights', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [31, 19]
  },
  45: {
    people: ['Harvey Milk'],
    places: ['San Francisco', 'United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [38, 41]
  },
  46: {
    people: ['Rigoberta Menchu'],
    places: ['Guatemala'],
    movements: ['indigenous_rights'],
    regions: ['latin_america'],
    influencedBy: [17]
  },
  47: {
    people: ['Flossie Wong-Staal'],
    places: ['United States'],
    movements: ['public_health'],
    regions: ['north_america'],
    influencedBy: [18]
  },
  48: {
    people: ['Disability Rights Movement'],
    places: ['United States'],
    movements: ['disability_rights', 'civil_rights'],
    regions: ['north_america'],
    influencedBy: [44, 31]
  },
  49: {
    people: [],
    places: ['United States'],
    movements: ['disability_rights'],
    regions: ['north_america'],
    influencedBy: [48, 44]
  },
  50: {
    people: [],
    places: ['United States'],
    movements: ['indigenous_sovereignty'],
    regions: ['north_america'],
    influencedBy: [37, 42]
  },
  51: {
    people: [],
    places: ['Texas', 'United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [38, 41]
  },
  52: {
    people: ['Wangari Maathai'],
    places: ['Kenya'],
    movements: ['environmental_justice', 'civil_rights'],
    regions: ['africa'],
    influencedBy: [20]
  },
  53: {
    people: ['Alicia Garza', 'Patrisse Cullors', 'Opal Tometi'],
    places: ['United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [36, 57]
  },
  54: {
    people: [],
    places: ['United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [38, 51]
  },
  55: {
    people: ['Standing Rock Sioux'],
    places: ['North Dakota', 'United States'],
    movements: ['indigenous_sovereignty', 'environmental_justice'],
    regions: ['north_america'],
    influencedBy: [42, 50]
  },
  56: {
    people: ['Tarana Burke'],
    places: ['United States'],
    movements: ['survivor_justice'],
    regions: ['north_america'],
    influencedBy: [21]
  },
  57: {
    people: ['George Floyd'],
    places: ['Minneapolis', 'United States'],
    movements: ['civil_rights'],
    regions: ['north_america'],
    influencedBy: [53]
  },
  58: {
    people: [],
    places: ['North America'],
    movements: ['language_revitalization', 'indigenous_sovereignty'],
    regions: ['north_america'],
    influencedBy: [22, 55]
  },
  59: {
    people: [],
    places: ['United States'],
    movements: ['labor_rights'],
    regions: ['north_america'],
    influencedBy: [30, 35]
  },
  60: {
    people: [],
    places: ['European Union'],
    movements: ['disability_rights'],
    regions: [],
    influencedBy: [49, 48]
  }
}
