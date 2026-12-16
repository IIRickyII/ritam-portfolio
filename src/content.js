export const CONTACT = {
  email: 'ritam.biswas.10@gmail.com',
  phones: ['+46 76-444-3846', '+91 727-802-4495'],
  linkedin: 'https://www.linkedin.com/in/ritam-biswas-56b5b715b',
  github: 'https://github.com/IIRickyII',
  instagram: 'https://www.instagram.com/ritam.biswas.10/',
}

// In the texts, **words** between asterisks are the keywords a reader should catch at a glance.

export const NOW = [
  {
    title: 'Master’s thesis',
    text: 'I will carry out my thesis with the team at the **Intelligent Heart Technology Lab**.',
  },
  {
    title: 'Space plasma research',
    text: 'At KTH I analyse **satellite and ground-based measurements** and write the **software** that processes them.',
  },
  {
    title: 'Open to new roles',
    text: 'I am looking for positions in **R&D, process engineering and doctoral research**, and welcome internships and collaborations.',
  },
]

const DRIVE = { kind: 'travel', label: 'Voltage', min: -65, max: 65, step: 1, start: 0 }

/**
 * The three projects with a page of their own. Everything is written for a reader without a technical
 * background; `more` and `detail` hold the engineering, which the page keeps folded until asked for.
 * `chapters` follow the poses in src/scenes; `designs` are the models a visitor can open and move around in.
 */
export const PROJECTS = [
  {
    id: 'actuator',
    title: 'A silicon chip with moving parts',
    role: 'Group project at KTH',
    short: 'A chip with **seven moving devices**, meant to redirect light by shifting a mirror. We designed it, made it in a **cleanroom** and tested it.',
    lead: 'Most chips have no moving parts. Ours has **seven devices that slide** when a voltage is applied, designed to shift the mirror that redirects light in an **optical switch**. As a group we designed, simulated, **made and tested** it.',
    image: { name: 'chip', width: 1500, height: 1500, alt: 'The finished silver chip on a metal stand, with seven devices etched into its surface', at: '50% 40%' },
    tour: 'b',
    control: DRIVE,
    chapters: [
      { title: 'One of seven devices', text: 'This model is built from the drawing we used to make the chip. The moving part is shown in gold; the real chip is silver throughout. Drag to turn it.', value: 0 },
      { title: 'Moved by electricity', text: 'Rows of fine teeth interlock without touching. A voltage draws them together, and the gold part slides sideways. Use the slider to move it.', value: 50 },
      { title: 'Returned by springs', text: 'Thin silicon springs bring the gold part back when the voltage is removed. In our simulation it travels 0.045 mm to one side.', value: 50 },
      { title: 'Made in a cleanroom', text: 'We drew the pattern with a laser, etched it into silicon and freed the moving parts from the material beneath them.', value: 0 },
      { title: 'What worked, and what did not', text: 'All seven devices moved. One later stopped returning to its starting position, and the built-in locks did not respond to voltage. We proposed eight changes for a second version.', value: 0 },
    ],
    designsTitle: 'Every design on the chip',
    designsText: 'Moving parts are gold, the parts that drive them pale blue, the locks teal and the fixed parts grey.',
    designs: [
      { id: 'chip', title: 'The whole chip', text: 'All seven devices on a chip 24 by 20 millimetres, shown down to the individual tooth.', control: DRIVE, layers: true },
      { id: 'a', title: 'Original design', text: 'Our first design, with the springs in the middle. In our simulation it only just reaches its full travel within the voltage we allowed.', more: 'Layout 5A6, etched 5A3 on the chip, with 186 teeth in each bank. In our model it needs about 64.8 V to travel 45 µm, just inside the 65 V limit.', control: DRIVE, layers: true },
      { id: 'b', title: 'Alternative design', text: 'With the springs at the four corners and more teeth, it travels the same distance at a lower voltage.', more: 'Layout 5B6, with 196 teeth in each bank. In our model it travels 45 µm at 62.5 V.', control: DRIVE, layers: true },
      { id: 'c', title: 'Original with a locking bar', text: 'A bar should hold the moving part in place. It moved when we pushed it with a probe, but not when we applied a voltage.', more: 'Layout 5C6, etched 5C3 on the chip. The bar is sprung, and its teeth should engage with the shuttle. Travel is shown without the lock.', control: DRIVE, layers: true },
      { id: 'd', title: 'Alternative with locking jaws', text: 'Two jaws should grip the top corners of the moving part. Like the bar, they moved under a probe but not when we applied a voltage.', more: 'Layout 5D6. The sprung jaws should grip the shuttle of the alternative actuator. Travel is shown without the lock.', control: DRIVE, layers: true },
    ],
    formal: 'MEMS comb-⁠drive actuator, course EK2360',
    detail: [
      { title: 'The device', text: 'The chip measures 24 by 20 mm and carries seven electrostatic comb-drive actuators. The one in the tour above, layout 5B6, measures 4.8 by 9.9 mm.' },
      { title: 'Electrostatic drive', text: 'A voltage across the interlocked comb teeth draws the shuttle sideways. The gaps between the teeth are 8 µm wide. The sliders follow the travel we modelled, up to 65 V.' },
      { title: 'Folded springs', text: 'Springs 10 µm wide suspend the shuttle and return it to rest. In COMSOL the design reached 45 µm to one side at 62.5 V, with a first resonance at 247 Hz.' },
      { title: 'Fabrication', text: 'The device layer is 100 µm of silicon on 2 µm of oxide and a thick handle wafer. We patterned it with laser lithography, etched it with RIE and DRIE, released it with vapour HF and sputtered aluminium for the contacts.' },
      { title: 'Test results', text: 'We tested the chip on a probe station. All seven actuators moved when driven. One no longer returned to rest, most likely because of stiction, and the interlocks did not switch under voltage.' },
    ],
  },
  {
    id: 'field',
    title: 'Raising the voltage limit of a diode',
    role: 'Simulation study at KTH, co-authored',
    short: 'Every power component fails above a certain voltage. We used **computer simulation** to find where it fails first, and how a **metal plate raises the limit**.',
    lead: 'A power diode lets current through in one direction and blocks it in the other. If the voltage becomes too high, it fails, starting **at its edge**. We used **computer simulation** to see how far a **metal plate** can raise that limit.',
    image: { name: 'field', width: 1500, height: 1500, alt: 'Simulated electrical stress drawn as a landscape, with two glowing peaks under a gold metal plate', at: '50% 50%' },
    tour: 'plate',
    control: { kind: 'peak', label: 'Voltage', min: 121.7, max: 189.7, step: 0.5 },
    chapters: [
      { title: 'Electrical stress as a landscape', text: 'This is a thin slice of silicon at the edge of the diode. Height and colour show the electrical stress. The gold bar is the metal plate.', value: 121.7 },
      { title: 'Where it would fail first', text: 'Stress gathers at the curved edge. Without the plate, the diode reaches its limit at about 122 volts. With the plate, it is still well below that point.', value: 121.7 },
      { title: 'A higher limit', text: 'With the plate, the highest stress moves to the plate’s edge as the voltage rises. The limit is now about 189 volts, 56% higher.', value: 189.7 },
    ],
    designsTitle: 'Every shape we compared',
    designsText: 'Height and colour show the electrical stress, on the same scale for all four. The white line is the boundary that blocks the current.',
    designs: [
      { id: 'flat', title: 'Ideal, without an edge', text: 'The ideal case. The stress is the same everywhere along the boundary, so the limit is high, at about 592 volts.', more: 'A flat junction. The field reaches its critical value at 591.7 V. The slice is 10 µm wide and 63 µm deep.' },
      { id: 'curved', title: 'Realistic, with a curved edge', text: 'A real component has an edge, and the stress gathers there. The limit drops to about 122 volts.', more: 'The limit is 121.5 V on our refined mesh. This map is from the standard mesh, at 127.7 V. The slice is 60 by 32 µm.' },
      { id: 'ring', title: 'With a guard ring', text: 'A second ring around the edge takes up part of the voltage. The limit rises to about 172 volts.', more: 'The ring is electrically floating. The limit is 171.9 V, and the peak field moves to the outer edge of the ring. The slice is 60 by 32 µm.', control: { kind: 'peak', label: 'Voltage', min: 121.7, max: 172.5, step: 0.1, start: 172.5 } },
      { id: 'plate', title: 'With a metal plate', text: 'A metal plate above the edge, drawn in gold, spreads the stress over a wider area. The limit rises to about 189 volts.', more: 'A field plate over the oxide. The limit is 189.1 V, and the peak field moves to the edge of the plate. The slice is 20 by 8 µm.', control: { kind: 'peak', label: 'Voltage', min: 121.7, max: 189.7, step: 0.5, start: 189.7 } },
    ],
    resultsTitle: 'The voltage each version can take',
    results: [
      { value: '592 V', text: 'The ideal diode, without an edge.' },
      { value: '122 V', text: 'The same diode with a realistic, curved edge.' },
      { value: '189 V', text: 'With a metal plate above the edge, 56% more than without it.' },
    ],
    note: 'These figures are estimates from simulation, not measurements on a real component.',
    formal: 'Junction termination in silicon and 4H-SiC, course IH2662',
    detail: [
      { title: 'Method', text: 'We built a reproducible Python workflow in Gmsh and DEVSIM. A curved junction edge concentrates the electric field, so breakdown is expected there first. We compared a plain edge, a floating guard ring and a field plate.' },
      { title: 'How the limit is defined', text: 'Each figure is the voltage at which the simulated peak field reaches a fixed critical value, 262 kV/cm in silicon. It is an estimate, not a measured breakdown voltage.' },
      { title: 'Plain junction', text: 'The flat junction reaches its limit at 591.7 V, against a 600 V analytical reference. With a curved edge it drops to 121.5 V. A 3D corner study showed a further 55.9% drop.' },
      { title: 'Field plate', text: 'The plate raises the limit in silicon to 189.1 V, 55.6% above the curved edge, and moves the peak field from the junction to the plate edge. In 4H-SiC it added 46.2%.' },
      { title: 'The map in the tour', text: 'The slice is 20 µm wide and 8 µm deep, and height and colour show the electric field. Between the two voltages we saved, the surface is interpolated.' },
    ],
    link: { text: 'View the simulation code', href: 'https://github.com/patoksanen/IH2662' },
  },
  {
    id: 'composite',
    title: 'How heat moves through a mixed material',
    role: 'Simulation study at KTH, co-authored',
    short: 'Some materials carry heat better in one direction than in another. We studied **how much of that effect remains** once the material is filled with **hard grains**.',
    lead: 'Carbon nanotubes that point the same way carry heat mainly in that direction. We used **computer simulation** to study how much of this effect remains in a **solid rocket propellant**, where hard grains fill most of the space.',
    image: { name: 'composite', width: 1500, height: 1500, alt: 'Close view of the modelled material: smooth white grains of three sizes packed in an amber binder', at: '50% 50%' },
    tour: undefined,
    control: { label: 'Space filled by grains', options: [['60%', '655 grains'], ['68%', '1,399 grains'], ['78%', '5,735 grains']] },
    chapters: [
      { title: 'One square millimetre', text: 'White grains in an amber, rubber-like binder, seen as a cut through the material. Our own program places the grains one by one.', value: 0 },
      { title: 'Filling the gaps', text: 'Large grains alone leave gaps. To fill 78% of the space, the program needed 5,735 grains in three sizes.', value: 2 },
      { title: 'What remains of the effect', text: 'In the two looser mixtures, more than a third of the effect remains at best. In the densest one only about 4% does, because the grains block the path of the heat.', value: 0 },
    ],
    designsTitle: 'Every arrangement we simulated',
    designsText: 'Each model uses the exact positions from our simulation. The simulation is flat; the height is added here for clarity.',
    designs: [
      { id: '60', title: '60% filled, 655 grains', text: 'The starting point of the study, with two sizes of grain on a square one millimetre wide.' },
      { id: '70', title: '68% filled, 1,399 grains', text: 'The same large grains, with many more small ones between them.' },
      { id: '80', title: '78% filled, 5,735 grains', text: 'The densest mixture. It took a third, much finer size of grain to fill the gaps.' },
      { id: '60-2', title: 'Second arrangement, 44 grains', text: 'The 60% mixture placed again at random. We used these repeats to check that the result does not depend on one arrangement.', more: 'The square is 100 µm wide.' },
      { id: '60-3', title: 'Third arrangement, 21 grains', text: 'Another random repeat at 60%, mostly with large grains.', more: 'The square is 100 µm wide.' },
      { id: '60-4', title: 'Fourth arrangement, 54 grains', text: 'The last random repeat at 60%, with the largest number of small grains.', more: 'The square is 100 µm wide.' },
    ],
    resultsTitle: 'How we checked the result',
    results: [
      { value: 'Under 1%', text: 'Change when we repeated the simulation in finer detail.' },
      { value: 'Under 5%', text: 'Variation when we arranged the grains differently.' },
    ],
    formal: 'Thermal anisotropy in AP/HTPB composite propellants, course IL2231',
    detail: [
      { title: 'Method', text: 'A two-scale COMSOL model. Effective medium theory describes the binder of HTPB rubber with aligned carbon nanotubes, and a 2D cross-section adds the ammonium perchlorate grains. The geometry is generated in Python.' },
      { title: 'Grain geometry', text: 'Random sequential adsorption places circular grains without overlap. The 60% and 68% beds use two grain sizes. Reaching 78% took a third, finer one.' },
      { title: 'Anisotropy retained', text: 'We measured the share of the binder’s excess anisotropy that remains in the full composite. At partial nanotube alignment it peaks at 39.2% in the 60% bed, 36.7% in the 68% bed and 4.3% in the densest bed.' },
      { title: 'Thermal resistance at the nanotubes', text: 'Higher thermal resistance between nanotubes and binder lowered the anisotropy ratio of the 60% bed from 2.059 to 1.595.' },
      { title: 'Validation', text: 'Refining the mesh changed the result by less than 1%. Across three random layouts at 60%, the relative standard deviation stayed below 5%.' },
    ],
    link: { text: 'View the simulation models', href: 'https://github.com/IIRickyII/IL2231-ap-htpb-thermal-anisotropy' },
  },
]

export const BUILDS = [
  {
    title: 'Early warnings for mainframes',
    field: 'Industrial R&D',
    text: 'A live dashboard for mainframes, the large computers that banks depend on. It uses **machine learning** to warn of likely crashes.',
    more: 'A real-time monitoring dashboard in Java, Spring Boot and Angular. Its machine learning models flag anomalies and likely crashes with 97% confidence.',
  },
  {
    title: 'Lab robot for cell culture',
    field: 'Robotics and automation',
    text: 'An **open-source robot** that pumps liquid to cell cultures, so that experiments can run automatically. I combined its mechanics, electronics and **Python software**.',
    more: 'A 3D gantry with a built-in peristaltic micro-pump. I joined the mechanics, electronics and control, wrote the serial and USB protocols for the pumps, and built the Python software that runs the workflows.',
  },
  {
    title: 'Vital signs monitor',
    field: 'Health technology',
    text: 'A connected device that reads the body’s vital signs and uses **machine learning** to recognise early warning signs.',
    more: 'An embedded IoT device that reads physiological data from its sensors in real time and applies machine learning to identify early warning patterns.',
  },
]

// `text` is always visible; the points open on request, the same way for every position.
export const EXPERIENCE = [
  {
    role: 'Student researcher, Space Plasma Physics',
    place: 'KTH Royal Institute of Technology, Stockholm',
    period: 'Sep 2026 to present',
    text: 'I analyse **satellite data** and build the **software tools** that process it.',
    points: [
      'Analyse satellite and ground-based instrument data to find trends and the physics behind them.',
      'Build the software that processes, analyses and plots the data.',
      'Review the literature and present findings in the field.',
    ],
  },
  {
    role: 'Student researcher, Micro and Nanosystems',
    place: 'KTH, Winkler Lab, Stockholm',
    period: 'Nov 2025 to Aug 2026',
    text: 'I developed an **open-source lab robot** for cell experiments and helped make **lab-on-a-chip** devices.',
    points: [
      'Developed an open-source 3D gantry that automates metabolic assessment and drug delivery in cell culture.',
      'Helped fabricate and test microfluidic and lab-on-a-chip devices for biological experiments.',
      'Prepared cell cultures and experimental setups, collected data and ran routine analysis.',
    ],
  },
  {
    role: 'Product Developer, R&D',
    place: 'BMC Software, Pune',
    period: 'Jan 2022 to Jul 2025',
    text: 'I worked in the core R&D team of a **Java development platform**, from design to release, including work in **generative AI** and **machine learning**.',
    points: [
      'Member of the core R&D team for BMC AMI DevX Workbench, a Java development platform for mainframe engineers, from early research and design to release and support.',
      'Designed and built the product’s **generative AI chatbot** on the Mistral and Llama language models.',
      'In early 2022, before generative AI was widely adopted, developed **machine learning models** that forecast CPU usage and likely system failures with 97% confidence, and a chatbot interface to the mainframe APIs.',
      'Redesigned the language tooling behind the editors, with **80% fewer syntax errors** and parsing three to four times faster.',
      'Contributed to more than eight major features across 11 releases, and led the migration of legacy automation to **Python**.',
      'Progressed from project intern to Associate Product Developer in July 2022, and to Product Developer 1 in May 2025.',
    ],
  },
]

export const SKILLS = [
  { stage: 'Design', tools: 'KLayout, Autodesk Fusion, SOI MEMS process' },
  { stage: 'Simulation', tools: 'COMSOL Multiphysics, DEVSIM TCAD, Gmsh, ParaView' },
  { stage: 'Fabrication', tools: 'Cleanroom fabrication, laser lithography, RIE, DRIE, vapour-HF release, microfluidics, lab-on-a-chip' },
  { stage: 'Testing', tools: 'Probe station, I-V and breakdown measurement, spectroscopy, laboratory robotics' },
  { stage: 'Software', tools: 'Python, data science, machine learning, LLM integration with Mistral and Llama, Java, Git, CI/CD' },
]

export const EDUCATION = [
  {
    degree: 'MS in Nanotechnology',
    school: 'KTH Royal Institute of Technology',
    period: 'Aug 2025 to Jun 2027',
    text: 'Thesis with the Intelligent Heart Technology Lab.',
  },
  {
    degree: 'MS in Data Science',
    school: 'Manipal Academy of Higher Education',
    period: 'Apr 2023 to Mar 2025',
    text: 'Machine learning, big data and AI foundations. CGPA 9.23.',
  },
  {
    degree: 'B.Tech in Electronics and Communication',
    school: 'RCC Institute of Information Technology',
    period: 'Jul 2018 to Jul 2022',
    text: 'Electronics and embedded systems. CGPA 8.67.',
  },
]
