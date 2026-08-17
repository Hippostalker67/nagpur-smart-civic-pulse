const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Nagpur Smart Civic-Pulse seed database process...');

  // 1. Clean existing records
  await prisma.adminNote.deleteMany();
  await prisma.complaintStatusHistory.deleteMany();
  await prisma.aIAnalysis.deleteMany();
  await prisma.complaintImage.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.department.deleteMany();
  await prisma.user.deleteMany();

  console.log('✓ Cleaned existing database records');

  // 2. Create Departments
  const departmentsData = [
    {
      name: 'Road & Civil Infrastructure Maintenance',
      code: 'ROAD_MAINT',
      email: 'roads@nagpurcivic.gov.in',
      contactPhone: '+91 712 2567020',
      icon: 'Construction',
      description: 'Responsible for road repairs, pothole filling, asphalt resurfacing, and pedestrian walkways across NMC and NMRDA zones.'
    },
    {
      name: 'Solid Waste & Sanitation Department',
      code: 'SOLID_WASTE',
      email: 'sanitation@nagpurcivic.gov.in',
      contactPhone: '+91 712 2567030',
      icon: 'Trash2',
      description: 'Handles municipal solid waste collection, dump clearance, bio-waste sanitization, and cleanliness drives.'
    },
    {
      name: 'Electrical & Streetlight Engineering',
      code: 'ELEC_LIGHTS',
      email: 'electrical@nagpurcivic.gov.in',
      contactPhone: '+91 712 2567040',
      icon: 'Zap',
      description: 'Maintains streetlights, high-mast poles, underground cables, and public electrical fixtures.'
    },
    {
      name: 'Nagpur Water Supply & OCW Operations',
      code: 'WATER_SUPPLY',
      email: 'watersupply@nagpurcivic.gov.in',
      contactPhone: '+91 712 2567050',
      icon: 'Droplet',
      description: 'Oversees 24x7 potable water distribution, pipeline maintenance, leak rectifications, and water quality testing.'
    },
    {
      name: 'Sewage, Stormwater & Drainage Works',
      code: 'DRAINAGE_SEW',
      email: 'drainage@nagpurcivic.gov.in',
      contactPhone: '+91 712 2567060',
      icon: 'Waves',
      description: 'Manages underground sewer lines, stormwater drainage channels, nullah desilting, and manhole safety.'
    },
    {
      name: 'Traffic Police & City Safety Authority',
      code: 'TRAFFIC_POL',
      email: 'traffic@nagpurpolice.gov.in',
      contactPhone: '+91 712 2567070',
      icon: 'ShieldAlert',
      description: 'Monitors smart traffic signals, pedestrian crossings, speed calming devices, and road safety encroachments.'
    },
    {
      name: 'Town Planning & Public Works Department',
      code: 'PUB_WORKS',
      email: 'townplanning@nagpurcivic.gov.in',
      contactPhone: '+91 712 2567080',
      icon: 'Building2',
      description: 'Oversees public parks, bridges, municipal buildings, street furniture, and civic infrastructure.'
    },
    {
      name: 'General Municipal Grievance Cell',
      code: 'GEN_GRIEVANCE',
      email: 'helpdesk@nagpurcivic.gov.in',
      contactPhone: '+91 712 2567000',
      icon: 'HelpCircle',
      description: 'Central ombudsman cell for cross-departmental coordination and escalation of citizen grievances.'
    }
  ];

  const deptMap = {};
  for (const dept of departmentsData) {
    const created = await prisma.department.create({ data: dept });
    deptMap[dept.code] = created.id;
  }
  console.log(`✓ Created ${departmentsData.length} Municipal Departments`);

  // 3. Create Users
  const passwordHash = await bcrypt.hash('admin123', 10);
  const citizenPasswordHash = await bcrypt.hash('citizen123', 10);

  const adminUser = await prisma.user.create({
    data: {
      name: 'Shri Rajesh Deshmukh, IAS',
      email: 'admin@nagpurpulse.gov.in',
      passwordHash: passwordHash,
      role: 'ADMIN',
      phone: '+91 712 2567001',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    }
  });

  const citizenAarav = await prisma.user.create({
    data: {
      name: 'Aarav Sharma',
      email: 'citizen@nagpur.in',
      passwordHash: citizenPasswordHash,
      role: 'CITIZEN',
      phone: '+91 98230 45678',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'
    }
  });

  const citizenPriya = await prisma.user.create({
    data: {
      name: 'Dr. Priya Kulkarni',
      email: 'priya.kulkarni@wanadongri.org',
      passwordHash: citizenPasswordHash,
      role: 'CITIZEN',
      phone: '+91 94221 88990',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
    }
  });

  const citizenRohit = await prisma.user.create({
    data: {
      name: 'Rohit Wanjari',
      email: 'rohit.wanjari@nagpur.in',
      passwordHash: citizenPasswordHash,
      role: 'CITIZEN',
      phone: '+91 88880 12345',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80'
    }
  });

  console.log('✓ Created 1 Admin & 3 Citizen Demo Accounts');

  // 4. Create Realistic Complaints across Nagpur & Wanadongri
  const complaintsData = [
    {
      trackingNumber: 'NGP-2026-000101',
      title: 'Massive crater pothole near GMC Medical Square Main Gate',
      description: 'There is an extremely deep and wide pothole right at the entrance of Government Medical College hospital. Two two-wheelers have already skidded and fallen during the evening rush hour. Needs emergency cold-mix patching.',
      category: 'Road & Potholes',
      urgency: 'CRITICAL',
      severityScore: 92,
      priorityScore: 138,
      status: 'IN_PROGRESS',
      latitude: 21.1272,
      longitude: 79.0963,
      area: 'Medical Square',
      wardNumber: 'Ward 28 (NMC Zone 4 - Dhantoli)',
      landmark: 'Opposite GMC Casualty & Trauma Centre Gate',
      address: 'Medical College Rd, Medical Square, Nagpur, Maharashtra 440003',
      userId: citizenAarav.id,
      departmentId: deptMap['ROAD_MAINT'],
      imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
      aiReason: 'Severe cavity on heavy ambulance and commuter corridor creating imminent danger of vehicular collisions and pedestrian harm.',
      modelUsed: 'lm-studio:qwen2.5-coder-7b-instruct',
      statusNotes: [
        { status: 'SUBMITTED', note: 'Grievance submitted by citizen with visual evidence.', date: new Date(Date.now() - 36 * 3600000) },
        { status: 'AI_ANALYZED', note: 'AI classified severity as 92/100 (CRITICAL urgency). Forwarded to Road Maintenance.', date: new Date(Date.now() - 35 * 3600000) },
        { status: 'ASSIGNED', note: 'Assigned to NMC Dhantoli Zone Junior Engineer Shri Vikas Raut.', date: new Date(Date.now() - 24 * 3600000) },
        { status: 'IN_PROGRESS', note: 'Repair crew deployed on site with asphalt leveling unit. Work underway.', date: new Date(Date.now() - 6 * 3600000) }
      ],
      adminNotes: [
        'Priority escalated due to proximity to Government Medical College Trauma Center.',
        'Asphalt repair contractor notified for same-day compaction.'
      ]
    },
    {
      trackingNumber: 'NGP-2026-000102',
      title: 'Overflowing open sewage drain near YCCE Campus Gate, Wanadongri',
      description: 'The main roadside sewage canal near the YCCE Engineering College entrance in Wanadongri is heavily clogged and overflowing onto the main road. Foul smell is spreading and college students cannot walk on the side pathway.',
      category: 'Drainage & Sewage',
      urgency: 'HIGH',
      severityScore: 84,
      priorityScore: 105,
      status: 'ASSIGNED',
      latitude: 21.0975,
      longitude: 78.9818,
      area: 'Wanadongri',
      wardNumber: 'Ward 12 (Wanadongri Nagar Parishad)',
      landmark: 'Near YCCE Main Arch & Hingna T-Point',
      address: 'Hingna Road, Wanadongri, Nagpur, Maharashtra 441110',
      userId: citizenPriya.id,
      departmentId: deptMap['DRAINAGE_SEW'],
      imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop&q=80',
      aiReason: 'Choked stormwater canal and sewage runoff creating biological contamination and restricting pedestrian movement near high-density student campus.',
      modelUsed: 'lm-studio:qwen2.5-coder-7b-instruct',
      statusNotes: [
        { status: 'SUBMITTED', note: 'Grievance submitted by citizen with geo-tag.', date: new Date(Date.now() - 48 * 3600000) },
        { status: 'AI_ANALYZED', note: 'AI classified severity as 84/100. Tagged for Sewage & Stormwater Department.', date: new Date(Date.now() - 47 * 3600000) },
        { status: 'ASSIGNED', note: 'Assigned to Wanadongri Municipal Sanitation Inspector.', date: new Date(Date.now() - 20 * 3600000) }
      ],
      adminNotes: [
        'Wanadongri desilting suction suction tanker scheduled for tomorrow 8:00 AM.'
      ]
    },
    {
      trackingNumber: 'NGP-2026-000103',
      title: 'Broken high-pressure drinking water line on Hingna MIDC Main Road',
      description: 'Potable water is gushing out under high pressure from a cracked underground pipeline joint near the MIDC industrial gate. Thousands of liters of clean drinking water are getting wasted while flooding the road.',
      category: 'Water Supply',
      urgency: 'HIGH',
      severityScore: 88,
      priorityScore: 110,
      status: 'IN_PROGRESS',
      latitude: 21.1082,
      longitude: 78.9645,
      area: 'Hingna',
      wardNumber: 'Ward 05 (Hingna Industrial Zone)',
      landmark: 'Near Lata Mangeshkar Hospital Turn & MIDC Gate 2',
      address: 'MIDC Electronic Zone, Hingna, Nagpur, Maharashtra 440028',
      userId: citizenRohit.id,
      departmentId: deptMap['WATER_SUPPLY'],
      imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
      aiReason: 'High volume potable municipal water line leakage leading to network pressure loss and street flooding.',
      modelUsed: 'lm-studio:qwen2.5-coder-7b-instruct',
      statusNotes: [
        { status: 'SUBMITTED', note: 'Report filed with geo-coordinates.', date: new Date(Date.now() - 14 * 3600000) },
        { status: 'AI_ANALYZED', note: 'AI identified Water Pipeline Burst. Forwarded to OCW Nagpur.', date: new Date(Date.now() - 13 * 3600000) },
        { status: 'ASSIGNED', note: 'OCW Quick Response Valve Team dispatched.', date: new Date(Date.now() - 10 * 3600000) },
        { status: 'IN_PROGRESS', note: 'Valve shutoff completed. Pipeline sleeve welding underway.', date: new Date(Date.now() - 2 * 3600000) }
      ],
      adminNotes: [
        'Main feeder valve 4 isolated. Estimated repair completion 3 hours.'
      ]
    },
    {
      trackingNumber: 'NGP-2026-000104',
      title: 'Sparking open junction box on electric pole near IT Park VNIT Gate',
      description: 'An open electrical junction box with exposed wires is sparking intermittently on the sidewalk near Persistent Systems and VNIT Back Gate. Pedestrians and college students walk here constantly.',
      category: 'Electricity & Streetlights',
      urgency: 'CRITICAL',
      severityScore: 96,
      priorityScore: 144,
      status: 'ASSIGNED',
      latitude: 21.1235,
      longitude: 79.0519,
      area: 'Gayatri Nagar / IT Park',
      wardNumber: 'Ward 31 (NMC Zone 3 - Laxmi Nagar)',
      landmark: 'Opposite Persistent Systems & VNIT Gate',
      address: 'South Ambazari Road, IT Park, Nagpur, Maharashtra 440022',
      userId: citizenAarav.id,
      departmentId: deptMap['ELEC_LIGHTS'],
      imageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80',
      aiReason: 'Exposed live electrical conductors sparking at pedestrian level; immediate electrocution and fire hazard.',
      modelUsed: 'lm-studio:qwen2.5-coder-7b-instruct',
      statusNotes: [
        { status: 'SUBMITTED', note: 'Grievance submitted by citizen.', date: new Date(Date.now() - 8 * 3600000) },
        { status: 'AI_ANALYZED', note: 'AI rated severity 96/100 (CRITICAL). Escalated directly to MSEDCL & NMC Electrical.', date: new Date(Date.now() - 7 * 3600000) },
        { status: 'ASSIGNED', note: 'Emergency lineman assigned for cable re-insulation and box enclosure.', date: new Date(Date.now() - 4 * 3600000) }
      ],
      adminNotes: [
        'MSEDCL Feeder Officer alerted on hotline.'
      ]
    },
    {
      trackingNumber: 'NGP-2026-000105',
      title: 'Unattended municipal garbage dump obstructing footpath near Sitabuldi Metro Station',
      description: 'A large mound of mixed municipal solid waste and rotting commercial vegetable boxes has been lying uncollected for 4 days outside the Sitabuldi Metro interchange exit. Stray cattle and dogs are scattering it across the walkway.',
      category: 'Garbage & Sanitation',
      urgency: 'HIGH',
      severityScore: 78,
      priorityScore: 97,
      status: 'AI_ANALYZED',
      latitude: 21.1458,
      longitude: 79.0832,
      area: 'Sitabuldi',
      wardNumber: 'Ward 17 (NMC Zone 2 - Dharampeth)',
      landmark: 'Near Sitabuldi Metro Station Exit 2',
      address: 'Tekdi Rd, Sitabuldi, Nagpur, Maharashtra 440012',
      userId: citizenRohit.id,
      departmentId: deptMap['SOLID_WASTE'],
      imageUrl: 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?w=800&auto=format&fit=crop&q=80',
      aiReason: 'Solid waste accumulation blocking public transit footpath causing sanitation hazard and pest infestation in high-footfall metro junction.',
      modelUsed: 'lm-studio:qwen2.5-coder-7b-instruct',
      statusNotes: [
        { status: 'SUBMITTED', note: 'Report filed by citizen.', date: new Date(Date.now() - 5 * 3600000) },
        { status: 'AI_ANALYZED', note: 'AI classified as Garbage & Sanitation (HIGH urgency).', date: new Date(Date.now() - 4 * 3600000) }
      ],
      adminNotes: []
    },
    {
      trackingNumber: 'NGP-2026-000106',
      title: 'Non-functional streetlights on West High Court Road, Dharampeth',
      description: 'Eight consecutive street light poles along WHC Road from Coffee House Square to Law College Square were completely pitch dark at night, causing female pedestrians to feel unsafe.',
      category: 'Electricity & Streetlights',
      urgency: 'MEDIUM',
      severityScore: 62,
      priorityScore: 62,
      status: 'RESOLVED',
      latitude: 21.1416,
      longitude: 79.0628,
      area: 'Dharampeth',
      wardNumber: 'Ward 14 (NMC Zone 2)',
      landmark: 'Coffee House Square to Zenda Chowk, WHC Road',
      address: 'West High Court Rd, Dharampeth, Nagpur, Maharashtra 440010',
      userId: citizenPriya.id,
      departmentId: deptMap['ELEC_LIGHTS'],
      imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80',
      aiReason: 'Cluster of streetlight outages along major commercial street impairing nighttime road illumination.',
      modelUsed: 'lm-studio:qwen2.5-coder-7b-instruct',
      statusNotes: [
        { status: 'SUBMITTED', note: 'Complaint submitted.', date: new Date(Date.now() - 72 * 3600000) },
        { status: 'AI_ANALYZED', note: 'AI categorized as Electricity & Streetlights.', date: new Date(Date.now() - 70 * 3600000) },
        { status: 'ASSIGNED', note: 'Assigned to Zone 2 Electrical Division.', date: new Date(Date.now() - 60 * 3600000) },
        { status: 'IN_PROGRESS', note: 'Faulty feeder circuit breaker and 8 LED bulbs being replaced.', date: new Date(Date.now() - 30 * 3600000) },
        { status: 'RESOLVED', note: 'Feeder switch repaired and all 8 streetlights restored. Night inspection confirmed functional.', date: new Date(Date.now() - 12 * 3600000) }
      ],
      adminNotes: [
        'Inspected on site by Junior Engineer. Restored successfully.'
      ]
    },
    {
      trackingNumber: 'NGP-2026-000107',
      title: 'Malfunctioning traffic signal causing gridlock at Manewada Ring Road Square',
      description: 'The traffic signal lights at Manewada Chowk are stuck on red in all four directions, resulting in extreme chaos, honking, and near-accidents between heavy trucks and city buses on the Ring Road.',
      category: 'Traffic & Public Safety',
      urgency: 'HIGH',
      severityScore: 82,
      priorityScore: 102,
      status: 'SUBMITTED',
      latitude: 21.1058,
      longitude: 79.0984,
      area: 'Manewada',
      wardNumber: 'Ward 36 (NMC Zone 9 - Hanuman Nagar)',
      landmark: 'Manewada Ring Road Chowk',
      address: 'Outer Ring Rd, Manewada, Nagpur, Maharashtra 440027',
      userId: citizenAarav.id,
      departmentId: deptMap['TRAFFIC_POL'],
      imageUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&auto=format&fit=crop&q=80',
      aiReason: 'Critical traffic signal controller lockup on heavy multi-lane ring corridor leading to vehicular gridlock and collision risk.',
      modelUsed: 'lm-studio:qwen2.5-coder-7b-instruct',
      statusNotes: [
        { status: 'SUBMITTED', note: 'Grievance submitted by citizen with live timestamp.', date: new Date(Date.now() - 2 * 3600000) }
      ],
      adminNotes: []
    },
    {
      trackingNumber: 'NGP-2026-000108',
      title: 'Damaged pedestrian safety railing near Nag River Bridge, Mahal',
      description: 'The iron safety railing guarding the pedestrian bridge walkway over the river is broken and rusted through. Children going to nearby school walk along this edge with a 15-foot drop.',
      category: 'Public Infrastructure',
      urgency: 'MEDIUM',
      severityScore: 58,
      priorityScore: 58,
      status: 'RESOLVED',
      latitude: 21.1442,
      longitude: 79.1126,
      area: 'Mahal',
      wardNumber: 'Ward 22 (NMC Zone 5 - Gandhibagh)',
      landmark: 'Near Shivaji Statue & Town Hall Bridge',
      address: 'Mahal Main Rd, Gandhibagh, Nagpur, Maharashtra 440032',
      userId: citizenRohit.id,
      departmentId: deptMap['PUB_WORKS'],
      imageUrl: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800&auto=format&fit=crop&q=80',
      aiReason: 'Structural failure of protective roadside balustrade over drainage channel creating fall hazard.',
      modelUsed: 'lm-studio:qwen2.5-coder-7b-instruct',
      statusNotes: [
        { status: 'SUBMITTED', note: 'Report filed by resident.', date: new Date(Date.now() - 90 * 3600000) },
        { status: 'AI_ANALYZED', note: 'AI processed report.', date: new Date(Date.now() - 88 * 3600000) },
        { status: 'ASSIGNED', note: 'Assigned to Public Works Department.', date: new Date(Date.now() - 80 * 3600000) },
        { status: 'IN_PROGRESS', note: 'Fabrication team welding new steel barrier panels.', date: new Date(Date.now() - 50 * 3600000) },
        { status: 'RESOLVED', note: 'New reinforced powder-coated safety railing installed and anchored.', date: new Date(Date.now() - 20 * 3600000) }
      ],
      adminNotes: [
        'Completed and signed off by PWD Inspector.'
      ]
    }
  ];

  for (const c of complaintsData) {
    const complaint = await prisma.complaint.create({
      data: {
        trackingNumber: c.trackingNumber,
        title: c.title,
        description: c.description,
        category: c.category,
        urgency: c.urgency,
        severityScore: c.severityScore,
        priorityScore: c.priorityScore,
        status: c.status,
        latitude: c.latitude,
        longitude: c.longitude,
        area: c.area,
        wardNumber: c.wardNumber,
        landmark: c.landmark,
        address: c.address,
        userId: c.userId,
        departmentId: c.departmentId,
        images: {
          create: {
            url: c.imageUrl,
            filename: `demo_${c.trackingNumber}.jpg`,
            size: 245000,
            mimeType: 'image/jpeg'
          }
        },
        aiAnalysis: {
          create: {
            category: c.category,
            urgency: c.urgency,
            severityScore: c.severityScore,
            departmentSuggested: departmentsData.find(d => deptMap[d.code] === c.departmentId)?.name || 'General Municipal Cell',
            reason: c.aiReason,
            modelUsed: c.modelUsed,
            confidence: 0.95
          }
        }
      }
    });

    // Create status history
    for (const sh of c.statusNotes) {
      await prisma.complaintStatusHistory.create({
        data: {
          complaintId: complaint.id,
          status: sh.status,
          note: sh.note,
          changedByUserId: adminUser.id,
          createdAt: sh.date
        }
      });
    }

    // Create admin notes
    for (const an of c.adminNotes) {
      await prisma.adminNote.create({
        data: {
          complaintId: complaint.id,
          authorId: adminUser.id,
          content: an,
          isInternal: true
        }
      });
    }
  }

  console.log(`✓ Seeded ${complaintsData.length} Realistic Demo Complaints for Nagpur & Wanadongri!`);
  console.log('\n=============================================');
  console.log('🎉 Nagpur Smart Civic-Pulse Database Ready!');
  console.log('Admin Account:   admin@nagpurpulse.gov.in / admin123');
  console.log('Citizen Account: citizen@nagpur.in        / citizen123');
  console.log('=============================================\n');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
