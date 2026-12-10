import { initDb, queryOne, execRun, closeDb } from './connection.js';
import { env } from '../config/env.js';
import { hashPassword } from '../utils/password.js';

export async function seedDatabase() {
  await initDb();

  // 1. Seed initial Admin account (only if no admins exist and env credentials are provided)
  const adminCountRow = await queryOne('SELECT COUNT(*) as count FROM admins');
  const adminCount = Number(adminCountRow?.count || 0);
  if (adminCount === 0 && env.adminSeed.email && env.adminSeed.password) {
    const hash = await hashPassword(env.adminSeed.password);
    await execRun(
      `INSERT INTO admins (name, email, password_hash, role, is_active)
       VALUES (?, ?, ?, 'super_admin', 1)`,
      [env.adminSeed.name, env.adminSeed.email.toLowerCase(), hash]
    );
    console.log(`Seeded initial admin account: ${env.adminSeed.email}`);
  }

  // 2. Seed Business Settings (Verified facts from Companies House & Facebook)
  const existingSettings = await queryOne('SELECT id FROM business_settings WHERE id = 1');
  if (!existingSettings) {
    const openingHours = {
      emergency247: true,
      note: '24/7 emergency callouts and late-night / after-hours mobile fitting available. Standard routine appointment hours should be confirmed by the owner in Admin > Opening Hours.',
      ownerConfirmed: false,
      days: [
        { day: 'Monday', status: '24/7 Emergency & By Appointment', open: '00:00', close: '23:59', is24Hours: true },
        { day: 'Tuesday', status: '24/7 Emergency & By Appointment', open: '00:00', close: '23:59', is24Hours: true },
        { day: 'Wednesday', status: '24/7 Emergency & By Appointment', open: '00:00', close: '23:59', is24Hours: true },
        { day: 'Thursday', status: '24/7 Emergency & By Appointment', open: '00:00', close: '23:59', is24Hours: true },
        { day: 'Friday', status: '24/7 Emergency & By Appointment', open: '00:00', close: '23:59', is24Hours: true },
        { day: 'Saturday', status: '24/7 Emergency & By Appointment', open: '00:00', close: '23:59', is24Hours: true },
        { day: 'Sunday', status: '24/7 Emergency & By Appointment', open: '00:00', close: '23:59', is24Hours: true },
      ],
    };

    const websiteSettings = {
      announcementBarEnabled: true,
      announcementBarText: '24/7 Emergency Mobile Tyre Callouts & Home Fitting Across Milford Haven & Pembrokeshire — Call 07709 935346',
      bookingNotice:
        'Submitting a booking request does not automatically guarantee an appointment slot. Mr G\'s Mobile Tyres LTD will contact you directly to confirm tyre availability, pricing, and your exact arrival time.',
      showFacebookRatingBadge: true,
      facebookRatingText: '100% Recommend (5 Facebook Reviews)',
      primaryBrandColor: '#F5B800',
    };

    const pendingConfirmations = [
      'Confirm structured standard (non-emergency) weekday & weekend appointment hours',
      'Confirm full list of Pembrokeshire & West Wales towns / maximum callout radius',
      'Confirm accepted payment methods (e.g. contactless card, cash, bank transfer, commercial fleet invoicing)',
      'Confirm whether wheel balancing, TPMS valve servicing, or motorcycle tyre fitting should be published as separate service pages',
      'Upload genuine company work photographs to Admin > Gallery Manager and official raster logo file if desired',
      'Confirm Privacy Policy, Cookie Policy, and Terms & Conditions with business owner / legal advisor',
      'Add remaining 2 Facebook customer reviews (hidden behind Facebook login) or Google Business Profile URL if applicable',
    ];

    await execRun(
      `INSERT INTO business_settings (
        id, business_name, legal_name, company_number, tagline, short_description,
        logo_url, phone, phone_display, email, whatsapp,
        address_line1, address_line2, city, county, postcode, country,
        show_map, map_embed_query, facebook_url, instagram_url, google_business_url,
        service_areas_summary, emergency_callout_available,
        opening_hours_json, payment_methods_note, website_settings_json, pending_confirmations_json
      ) VALUES (
        1, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?,
        ?, ?, ?, ?
      )`,
      [
        "Mr G's Mobile Tyres LTD",
        'MR GS MOBILE TYRES LTD',
        '17252325',
        '24/7 Mobile Tyre Fitting — We Come To Your Door Or Roadside',
        "Mr G's Mobile Tyres LTD delivers fast, reliable mobile tyre fitting, new tyre supply, after-hours commercial fleet support, and 24/7 emergency roadside tyre assistance from our base in Milford Haven, Pembrokeshire.",
        '/images/mr-gs-logo.webp',
        '+447709935346',
        '07709 935346',
        'mrgsmobiletyres@gmail.com',
        '447709935346',
        '25 Wentworth Close',
        'Hubberston',
        'Milford Haven',
        'Pembrokeshire',
        'SA73 3SF',
        'United Kingdom',
        1,
        '25 Wentworth Close, Hubberston, Milford Haven, SA73 3SF, UK',
        'https://www.facebook.com/p/Mr-Gs-Mobile-Tyres-LTD-61590531572829/',
        '',
        '',
        'Based in Hubberston, Milford Haven (SA73 3SF), providing mobile tyre fitting across Milford Haven, Pembrokeshire, and surrounding Welsh A-roads. Exact outer-area availability confirmed on request.',
        1,
        JSON.stringify(openingHours),
        'Payment methods are confirmed with your technician when your booking is verified. (Owner: update accepted payment options in Admin > Business Info.)',
        JSON.stringify(websiteSettings),
        JSON.stringify(pendingConfirmations),
      ]
    );
    console.log('Seeded business_settings.');
  }

  // 3. Seed SEO Settings
  const existingSeo = await queryOne('SELECT id FROM seo_settings WHERE id = 1');
  if (!existingSeo) {
    await execRun(
      `INSERT INTO seo_settings (
        id, site_name, title_template, default_title, default_description,
        default_og_image, canonical_base_url, robots_txt, local_business_type,
        price_range, geo_lat, geo_lng
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        "Mr G's Mobile Tyres LTD",
        "%s | Mr G's Mobile Tyres LTD",
        "Mr G's Mobile Tyres LTD | 24/7 Mobile Tyre Fitting in Milford Haven & Pembrokeshire",
        "Fast, reliable mobile tyre fitting at your home, workplace, or roadside. 24/7 emergency tyre callouts, new tyres ordered and fitted, and commercial fleet support across Milford Haven and Pembrokeshire.",
        '/images/hero-mobile-tyre.webp',
        env.siteUrl,
        `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${env.siteUrl}/sitemap.xml\n`,
        'TireShop',
        '',
        '51.7136',
        '-5.0442',
      ]
    );
    console.log('Seeded seo_settings.');
  }

  // 4. Seed Services (7 unique, deeply tailored services matching verified offerings)
  const servicesCount = Number((await queryOne('SELECT COUNT(*) as count FROM services'))?.count || 0);
  if (servicesCount === 0) {
    const servicesData = [
      {
        slug: 'mobile-tyre-fitting',
        name: 'Mobile Tyre Fitting',
        category: 'Core Mobile Services',
        short_description:
          'Convenient doorstep tyre fitting at your home, workplace, or driveway—saving you the hassle and wait of visiting a traditional garage.',
        hero_heading: 'Mobile Tyre Fitting at Your Home or Workplace',
        hero_subheading:
          'We bring fully equipped mobile tyre fitting directly to your door across Milford Haven and Pembrokeshire.',
        full_description:
          "Skip the waiting room and let Mr G's Mobile Tyres LTD come directly to you. Whether your car is parked on your driveway in Milford Haven, outside your workplace, or in a private car park across Pembrokeshire, our equipped mobile fitting van arrives ready to remove worn tyres, mount your replacements safely, inspect valve stems, and torque every wheel nut to specification.\n\nIf you require a specific tyre size or brand that is not immediately on the van, we source and order it promptly—often arranging next-day doorstep fitting—so you stay safe and legal with minimal disruption to your schedule.",
        image_url: '/images/service-mobile-fitting.webp',
        image_alt: 'Mobile tyre fitting service van attending a vehicle on a residential driveway',
        icon_name: 'Truck',
        benefits: [
          'Fitted directly at your home, driveway, or workplace',
          'Competitive local pricing without traditional garage overheads',
          'Prompt tyre ordering when specialist sizes are required',
          'Careful handling of modern alloy wheels and locking wheel nuts',
          'Flexible appointments including evening and after-hours slots',
        ],
        process_steps: [
          {
            title: 'Share Your Tyre Size & Location',
            description:
              'Book online or call 07709 935346 with your tyre sidewall size, vehicle details, and postcode.',
          },
          {
            title: 'Receive Confirmation & Quote',
            description:
              'We confirm stock or next-day order availability, pricing, and an agreed arrival window.',
          },
          {
            title: 'On-Site Mobile Fitting',
            description:
              'Our technician arrives in our equipped mobile van to fit, seat, inflate, and safely torque your wheel.',
          },
          {
            title: 'Final Safety Check',
            description:
              'Tyre pressures are verified and your vehicle is left ready for the road with no garage wait.',
          },
        ],
        faqs: [
          {
            question: 'How much space do you need on my driveway?',
            answer:
              'We need safe, level ground around the affected wheel(s) and space for our mobile fitting van to park safely nearby. Please include any narrow-lane or parking access notes when booking.',
          },
          {
            question: 'What if you do not have my exact tyre size on the van?',
            answer:
              'Just call or submit your size—we regularly order specialist tyres in quickly and return to your address to fit them, often the very next day.',
          },
          {
            question: 'Do I need to provide my locking wheel nut key?',
            answer:
              'Yes, please have your locking wheel nut adapter ready before your appointment if your vehicle has security wheel bolts.',
          },
        ],
        vehicle_types: ['Cars & Hatchbacks', 'Estates & Saloons', 'SUVs & 4x4s', 'Light Vans'],
        cta_text: 'Book Mobile Tyre Fitting',
        seo_title: 'Mobile Tyre Fitting Milford Haven & Pembrokeshire',
        meta_description:
          "Book convenient mobile tyre fitting at your home or workplace with Mr G's Mobile Tyres LTD in Milford Haven and Pembrokeshire. Competitive prices and fast turnaround.",
        sort_order: 1,
        is_featured: 1,
      },
      {
        slug: 'emergency-tyre-assistance',
        name: '24/7 Emergency Tyre Assistance',
        category: 'Emergency Callouts',
        short_description:
          'Round-the-clock emergency roadside tyre assistance for sudden blowouts, damaged tyres, and stranded motorists—day or night.',
        hero_heading: '24/7 Emergency Roadside Tyre Assistance',
        hero_subheading:
          'Stranded with a flat or shredded tyre? Call 07709 935346 for urgent mobile roadside response across Milford Haven and Pembrokeshire.',
        full_description:
          "A sudden blowout or flat tyre rarely happens at a convenient hour. Mr G's Mobile Tyres LTD provides dedicated 24/7 emergency tyre callout support—including late-night assistance on busy A-roads and rural Pembrokeshire routes.\n\nWe prioritise roadside safety first, working calmly and efficiently (including coordinating safely alongside roadside recovery or Dyfed-Powys Police when incidents happen in exposed locations) to get you moving again without the cost and delay of a recovery truck.",
        image_url: '/images/service-emergency-roadside.webp',
        image_alt: '24/7 emergency roadside mobile tyre assistance on a UK A-road at night',
        icon_name: 'Siren',
        benefits: [
          '24/7 emergency callout availability, including late nights',
          'Direct phone and WhatsApp contact with the technician—no call centres',
          'Experienced handling high-risk A-road and rural roadside callouts',
          'Avoids unnecessary vehicle recovery and towing delays',
          'Fast sourcing for uncommon sizes if an urgent follow-up fit is needed',
        ],
        process_steps: [
          {
            title: 'Move to a Safe Spot',
            description:
              'Pull off the carriageway safely if possible, switch on hazard lights, and stay clear of live traffic.',
          },
          {
            title: 'Call 07709 935346 Immediately',
            description:
              'For emergencies, calling us directly is fastest. Share your exact road/landmark, postcode or WhatsApp pin, and tyre size.',
          },
          {
            title: 'Dispatch & ETA Confirmation',
            description:
              'We confirm tyre availability and give you a realistic arrival estimate before setting off.',
          },
          {
            title: 'Safe Roadside Tyre Fitment',
            description:
              'We replace or assess your damaged tyre safely at the roadside so you can continue your journey.',
          },
        ],
        faqs: [
          {
            question: 'Should I use the online form or call for a roadside emergency?',
            answer:
              'If you are currently stranded at the roadside, please call +44 7709 935346 immediately (or send your location pin on WhatsApp after calling) so we can respond without delay.',
          },
          {
            question: 'Can you help late at night?',
            answer:
              'Yes. Our 24/7 emergency service responds to late-night callouts, and if a rare tyre size is not in local night stock, we help arrange the fastest possible next-day supply and fit.',
          },
          {
            question: 'What information helps you reach me quickest?',
            answer:
              'Your exact road number/landmark or postcode, tyre size from the sidewall (e.g. 205/55 R16), whether you have a locking wheel nut key, and whether the car is safely off the carriageway.',
          },
        ],
        vehicle_types: ['Stranded Cars', 'SUVs & 4x4s', 'Commuter Vehicles', 'Commercial Vans'],
        cta_text: 'Request Emergency Assistance',
        seo_title: '24/7 Emergency Mobile Tyre Callout Milford Haven & Pembrokeshire',
        meta_description:
          "24/7 emergency roadside tyre assistance in Milford Haven and Pembrokeshire. Late-night blowout and flat tyre mobile callouts from Mr G's Mobile Tyres LTD.",
        sort_order: 2,
        is_featured: 1,
      },
      {
        slug: 'new-tyres',
        name: 'New Tyres & Supply',
        category: 'Tyre Supply',
        short_description:
          'Quality new tyres supplied and fitted at your door—from everyday budget options to mid-range and specialist orders.',
        hero_heading: 'New Tyres Supplied & Fitted at Your Door',
        hero_subheading:
          'Honest advice, competitive local pricing, and fast ordering for cars, 4x4s, and vans across Pembrokeshire.',
        full_description:
          "Choosing the right new tyres makes an immediate difference to wet-weather braking, road noise, and fuel economy—especially on Pembrokeshire's coastal roads and wet A-roads. Mr G's Mobile Tyres LTD supplies and fits brand-new tyres tailored to your vehicle load rating, speed index, and driving budget.\n\nWhether you need a single replacement or a full set of four, we quote transparently without hidden garage extras. Even if your vehicle uses an uncommon tyre size, we source it through our suppliers and come directly to your home or business to fit it.",
        image_url: '/images/service-new-tyres.webp',
        image_alt: 'Brand new replacement car and SUV tyres ready for mobile fitment',
        icon_name: 'Disc',
        benefits: [
          'Transparent quotes often more competitive than fixed garages',
          'Correct load and speed ratings matched to your vehicle',
          'Prompt ordering for non-stock or specialist tyre dimensions',
          'Single tyre, axle pair, or full set of four fitted at your address',
          'Friendly, straightforward advice without pushy upselling',
        ],
        process_steps: [
          {
            title: 'Check Your Sidewall Size',
            description:
              'Read the code printed on your current tyre sidewall (for example 225/45 R17 94W) or send us a photo.',
          },
          {
            title: 'Compare Options & Quote',
            description:
              'We confirm stock or next-day order options across suitable budget, mid-range, or premium tiers.',
          },
          {
            title: 'Confirm Fitting Slot',
            description:
              'Pick a home, work, or after-hours appointment that suits your week.',
          },
          {
            title: 'Delivered & Fitted On Site',
            description:
              'We bring your new tyres directly to you and fit them cleanly with zero trips to a depot.',
          },
        ],
        faqs: [
          {
            question: 'How do I find my tyre size?',
            answer:
              'Look at the rubber sidewall of your tyre for a sequence like 205/55 R16 91V. You can also send a clear photo via WhatsApp to 07709 935346 if you are unsure.',
          },
          {
            question: 'Can you order specific tyre sizes if they are not in stock today?',
            answer:
              'Yes—as our customers have reviewed, even late-evening calls for out-of-stock sizes can often be ordered in and fitted at your address the very next day.',
          },
          {
            question: 'Should I replace tyres in pairs?',
            answer:
              'Where one tyre is severely worn or damaged and the opposite tyre on the same axle is close to the 1.6mm UK legal limit, replacing in pairs provides balanced grip and braking.',
          },
        ],
        vehicle_types: ['Everyday Cars', 'Performance Saloons', 'SUVs & 4x4s', 'Light Commercial Vans'],
        cta_text: 'Order & Book New Tyres',
        seo_title: 'New Tyres Supplied & Fitted in Milford Haven | Mobile Tyre Dealer',
        meta_description:
          "Order and fit brand new tyres at home or work with Mr G's Mobile Tyres LTD. Competitive local prices and prompt sourcing in Milford Haven & Pembrokeshire.",
        sort_order: 3,
        is_featured: 1,
      },
      {
        slug: 'tyre-replacement',
        name: 'Tyre Replacement',
        category: 'Core Mobile Services',
        short_description:
          'Safe, thorough replacement of worn, split, bulged, or MOT-failed tyres right where your vehicle is parked.',
        hero_heading: 'Fast Mobile Tyre Replacement Without Leaving Home',
        hero_subheading:
          'Worn tread, sidewall bulge, kerb damage, or MOT advisory? We replace damaged and illegal tyres on your driveway.',
        full_description:
          "Driving on tyres below the UK legal minimum tread depth of 1.6mm—or with sidewall bulges, exposed cords, or deep kerb cuts—risks both safety and steep penalty points. With Mr G's Mobile Tyres LTD, you never have to drive an unsafe vehicle to a tyre bay.\n\nWe come straight to your parked car or van, inspect the wheel rim for corrosion or bead leaks, remove the unserviceable tyre, fit a fresh replacement, and verify pressure and nut torque before handing back your keys.",
        image_url: '/images/service-tyre-replacement.webp',
        image_alt: 'Technician replacing a worn vehicle tyre using professional mobile equipment',
        icon_name: 'RefreshCw',
        benefits: [
          'Avoid driving illegally or unsafely on damaged or bald tyres',
          'Ideal for pre-MOT tyre replacements and kerb-strike damage',
          'Thorough rim bead and valve inspection during replacement',
          'Quick turnaround appointments that fit around work and family',
          'Old unserviceable tyre removed cleanly from your wheel',
        ],
        process_steps: [
          {
            title: 'Identify Affected Tyre(s)',
            description:
              'Let us know which wheel(s) need replacing and whether there is kerb or rim damage.',
          },
          {
            title: 'Confirm Replacement Tyre',
            description:
              'We confirm the right replacement tyre and agree your appointment window.',
          },
          {
            title: 'Safe Wheel Removal & Mounting',
            description:
              'Your vehicle is jacked safely at manufacturer jacking points and the replacement tyre is mounted.',
          },
          {
            title: 'Torque & Pressure Verification',
            description:
              'Wheel nuts are torqued accurately and pressures set to the vehicle placard specification.',
          },
        ],
        faqs: [
          {
            question: 'What is the legal minimum tyre tread depth in the UK?',
            answer:
              'UK law requires at least 1.6mm of tread across the central three-quarters of the tyre breadth around the entire circumference. Many drivers replace around 2–3mm for safer wet grip.',
          },
          {
            question: 'Can a tyre with a sidewall bulge be repaired?',
            answer:
              'No. Sidewall bulges indicate internal structural cord damage and cannot be safely repaired—the tyre must be replaced before driving.',
          },
          {
            question: 'Can you replace all four tyres in a single visit?',
            answer:
              'Yes, simply select the number of tyres in our booking form so we bring all required replacements and allocate enough time.',
          },
        ],
        vehicle_types: ['Cars', 'SUVs & 4x4s', 'Light Vans', 'MOT-Prep Vehicles'],
        cta_text: 'Book Tyre Replacement',
        seo_title: 'Mobile Tyre Replacement Milford Haven & Pembrokeshire',
        meta_description:
          "Replace worn, damaged, or MOT-failed tyres at your doorstep with Mr G's Mobile Tyres LTD in Milford Haven and Pembrokeshire.",
        sort_order: 4,
        is_featured: 1,
      },
      {
        slug: 'puncture-repair',
        name: 'Puncture Repair',
        category: 'Tyre Repairs',
        short_description:
          'Mobile puncture inspections and safe, British Standard-compliant repairs when your tyre is repairable—or immediate replacement if not.',
        hero_heading: 'Mobile Puncture Inspection & Tyre Repair',
        hero_subheading:
          'Picked up a nail or screw? We inspect the tyre internally at your location and repair it safely where permitted.',
        full_description:
          "Not every flat tyre means you have to buy a brand-new tyre. If a nail or screw has punctured the central tread area and the tyre has not been driven flat, a professional internal repair may safely restore the tyre.\n\nMr G's Mobile Tyres LTD removes the tyre from the rim on site to inspect the internal carcass properly. Safety always comes first: we only repair punctures that meet strict UK safety criteria (BS AU 159 guidelines). If the sidewall is damaged, the puncture is near the shoulder, or run-flat internal damage is present, we explain why clearly and can fit a replacement tyre for you.",
        image_url: '/images/service-puncture-repair.webp',
        image_alt: 'Close-up inspection of a vehicle tyre tread for safe puncture repair',
        icon_name: 'ShieldCheck',
        benefits: [
          'Honest on-site inspection—we repair when safe, never push needless replacements',
          'Full internal carcass inspection with the tyre removed from the wheel',
          'Follows UK BS AU 159 repair safety boundaries',
          'Seamless fallback to a replacement tyre if the puncture is unrepairable',
          'Saves time compared to inflating and limping to a garage',
        ],
        process_steps: [
          {
            title: 'Do Not Drive on a Flat Tyre',
            description:
              'Driving even a short distance flat can crush the inner sidewall and turn a repairable puncture into a replacement.',
          },
          {
            title: 'Book an Inspection Visit',
            description:
              'Share your tyre size just in case a replacement tyre is required after internal inspection.',
          },
          {
            title: 'Internal Tyre Assessment',
            description:
              'We dismount the tyre, locate the breach, and verify whether it falls inside the safe repair zone.',
          },
          {
            title: 'Permanent Repair or Replacement',
            description:
              'If safe, we carry out a permanent internal repair, remount, and pressure-test the tyre.',
          },
        ],
        faqs: [
          {
            question: 'When can a punctured tyre be safely repaired?',
            answer:
              'Generally, a single puncture up to 6mm in the central tread area—with no sidewall damage, no prior overlapping repairs, adequate legal tread depth, and no internal run-flat crumbling—can be safely repaired.',
          },
          {
            question: 'Should I use emergency tyre sealant foam before calling?',
            answer:
              'Sealant foam can sometimes coat the inside of the tyre and TPMS sensor, making a clean internal repair difficult or impossible. If you are parked safely, it is usually better to call us first.',
          },
          {
            question: 'What if my tyre turns out to be unrepairable?',
            answer:
              'Because you provide your tyre size when booking, we can confirm replacement availability beforehand so you are never left stuck.',
          },
        ],
        vehicle_types: ['Passenger Cars', 'SUVs & Crossovers', 'Light Vans'],
        cta_text: 'Book Puncture Inspection',
        seo_title: 'Mobile Puncture Repair Milford Haven & Pembrokeshire',
        meta_description:
          "Safe mobile puncture repair and tyre inspection at your home or workplace across Milford Haven and Pembrokeshire from Mr G's Mobile Tyres LTD.",
        sort_order: 5,
        is_featured: 1,
      },
      {
        slug: 'car-tyres',
        name: 'Car & 4x4 Tyres',
        category: 'Vehicle Tyres',
        short_description:
          'Dedicated mobile tyre fitting for hatchbacks, saloons, estates, SUVs, and 4x4 vehicles across Milford Haven and Pembrokeshire.',
        hero_heading: 'Car, SUV & 4x4 Mobile Tyre Fitting',
        hero_subheading:
          'From everyday family hatchbacks to large 4x4 and prestige alloy wheels, fitted with care at your address.',
        full_description:
          "Modern cars, SUVs, and 4x4s rely on properly matched tyres—often with larger low-profile alloy wheels, Extra Load (XL) casings, or all-terrain tread patterns suited to Welsh rural lanes. Mr G's Mobile Tyres LTD takes extra care with your alloys and vehicle jacking points while delivering prompt mobile service right to your door.\n\nWhether you need economical everyday tyres for the school run, high-grip touring tyres for commuting, or durable 4x4 tyres for rural Pembrokeshire roads, we supply and fit the right match at competitive local prices.",
        image_url: '/images/service-car-tyres.webp',
        image_alt: 'Car and 4x4 tyres fitted professionally to alloy wheels',
        icon_name: 'Car',
        benefits: [
          'Covers hatchbacks, saloons, estates, prestige cars, SUVs, and 4x4s',
          'Careful alloy-friendly mounting and proper wheel nut torquing',
          'Correct XL (Extra Load), SUV, and all-season/all-terrain options sourced',
          'Fitted at home while you carry on with your day',
          'Fast next-day ordering for specialist low-profile or 4x4 sizes',
        ],
        process_steps: [
          {
            title: 'Provide Vehicle & Tyre Details',
            description:
              'Enter your make, model, registration, and tyre sidewall code in our quick booking wizard.',
          },
          {
            title: 'Tailored Tyre Recommendation',
            description:
              'We confirm stock and give clear options matched to your vehicle and driving style.',
          },
          {
            title: 'Careful Doorstep Fitment',
            description:
              'We attend at your confirmed time and fit your new car or 4x4 tyres with care.',
          },
          {
            title: 'Ready for the Road',
            description:
              'Final pressure check and wheel torque check completed before we leave.',
          },
        ],
        faqs: [
          {
            question: 'Do you fit large SUV and 4x4 tyres?',
            answer:
              'Yes, we regularly attend SUVs and 4x4 vehicles in Milford Haven and across Pembrokeshire, including Extra Load (XL) and all-terrain tyre specifications.',
          },
          {
            question: 'Can I book different front and rear tyre sizes?',
            answer:
              'Yes—many modern BMW, Mercedes, and performance cars use staggered front/rear tyre sizes. Mention both sizes in the additional information field when booking.',
          },
        ],
        vehicle_types: ['Hatchbacks', 'Saloons & Estates', 'Prestige Alloys', 'SUVs & 4x4s'],
        cta_text: 'Book Car or 4x4 Tyres',
        seo_title: 'Mobile Car & 4x4 Tyres Milford Haven & Pembrokeshire',
        meta_description:
          "Mobile car, SUV, and 4x4 tyre fitting at your door in Milford Haven and Pembrokeshire. Fast service and fair prices from Mr G's Mobile Tyres LTD.",
        sort_order: 6,
        is_featured: 1,
      },
      {
        slug: 'van-tyres',
        name: 'Van & Fleet Tyres',
        category: 'Commercial & Fleet',
        short_description:
          'Commercial C-rated van tyres and flexible after-hours fleet tyre supply & fitting to keep Pembrokeshire businesses moving.',
        hero_heading: 'Van & Commercial Fleet Mobile Tyre Fitting',
        hero_subheading:
          'After-hours and on-yard tyre supply and fitting designed to eliminate costly downtime for local trades and fleets.',
        full_description:
          "When a work van or fleet vehicle is off the road waiting at a tyre depot, your business loses valuable hours. Mr G's Mobile Tyres LTD supports local tradespeople, contractors, and Pembrokeshire commercial fleets with heavy-duty commercial (C-rated) van tyres supplied and fitted directly at your yard, depot, or job site.\n\nWe understand commercial schedules—that is why we offer flexible after-hours fleet tyre supply and fitting so your vans are inspected, fitted, and ready for the morning shift with zero disruption to your crew.",
        image_url: '/images/service-van-fleet.webp',
        image_alt: 'Commercial van and fleet mobile tyre fitting at a business yard',
        icon_name: 'Briefcase',
        benefits: [
          'After-hours and out-of-hours fleet fitting to avoid workday downtime',
          'Heavy-duty C-rated / high load-index commercial van tyres',
          'Multi-tyre and multi-vehicle yard visits arranged to suit your schedule',
          'Trusted by local Pembrokeshire commercial operators',
          'Direct line to your technician for rapid commercial response',
        ],
        process_steps: [
          {
            title: 'Send Fleet Tyre List or Single Van Size',
            description:
              'Call, WhatsApp, or submit a booking with the C-rated tyre sizes and load index required.',
          },
          {
            title: 'Schedule Around Your Shift',
            description:
              'We arrange early morning, daytime yard, or after-hours evening fitting so vehicles stay productive.',
          },
          {
            title: 'On-Site Yard or Job-Site Fitting',
            description:
              'Our van attends your depot or site with the correct commercial-grade tyres and equipment.',
          },
          {
            title: 'Fleet Ready for Next Dispatch',
            description:
              'All fitted tyres are inflated to commercial load pressures and wheel nuts torqued safely.',
          },
        ],
        faqs: [
          {
            question: 'Do you offer after-hours fitting for commercial vans and fleets?',
            answer:
              'Yes. We regularly supply and fit fleet tyres outside standard working hours so local businesses avoid losing active work time during the day.',
          },
          {
            question: 'Why do vans need C-rated tyres?',
            answer:
              'Commercial vans carry heavier payloads and require reinforced sidewalls and higher load indices (marked with a "C" after the rim size, e.g. 215/65 R16C) for safety and legal compliance.',
          },
          {
            question: 'Can you attend our business yard for multiple vehicles?',
            answer:
              'Yes—please call 07709 935346 or include all vehicle details in your enquiry so we can source the full tyre order and schedule a dedicated yard visit.',
          },
        ],
        vehicle_types: ['Small Trades Vans', 'Medium & LWB Panel Vans', 'Tippers & Pickups', 'Local Business Fleets'],
        cta_text: 'Book Van or Fleet Tyres',
        seo_title: 'Mobile Van & Commercial Fleet Tyres Milford Haven & Pembrokeshire',
        meta_description:
          "Commercial van tyre fitting and after-hours fleet tyre supply in Milford Haven and Pembrokeshire. Minimise downtime with Mr G's Mobile Tyres LTD.",
        sort_order: 7,
        is_featured: 1,
      },
    ];

    for (const s of servicesData) {
      await execRun(
        `INSERT INTO services (
          slug, name, category, short_description, hero_heading, hero_subheading,
          full_description, image_url, image_alt, icon_name,
          benefits_json, process_steps_json, faqs_json, vehicle_types_json,
          cta_text, seo_title, meta_description, sort_order, is_featured, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          s.slug,
          s.name,
          s.category,
          s.short_description,
          s.hero_heading,
          s.hero_subheading,
          s.full_description,
          s.image_url,
          s.image_alt,
          s.icon_name,
          JSON.stringify(s.benefits),
          JSON.stringify(s.process_steps),
          JSON.stringify(s.faqs),
          JSON.stringify(s.vehicle_types),
          s.cta_text,
          s.seo_title,
          s.meta_description,
          s.sort_order,
          s.is_featured,
        ]
      );
    }
    console.log(`Seeded ${servicesData.length} services.`);
  }

  // 5. Seed Locations (Strictly verified base & regional coverage — no fake addresses)
  const locationsCount = Number((await queryOne('SELECT COUNT(*) as count FROM locations'))?.count || 0);
  if (locationsCount === 0) {
    const locationsData = [
      {
        slug: 'milford-haven',
        name: 'Milford Haven',
        region: 'Pembrokeshire, Wales',
        postcode_prefix: 'SA73',
        short_description:
          'Our home operating base in Milford Haven (SA73)—delivering rapid doorstep mobile tyre fitting, emergency callouts, and van fleet support.',
        hero_heading: 'Mobile Tyre Fitting in Milford Haven (SA73)',
        hero_subheading:
          "Based right here in Milford Haven, Mr G's Mobile Tyres LTD provides rapid home, workplace, and 24/7 emergency roadside tyre fitting across SA73.",
        content:
          "Mr G's Mobile Tyres LTD is proudly based in Milford Haven, operating from Hubberston (SA73 3SF). Because we are genuinely local to the town, our customers benefit from swift response times, straightforward local pricing, and personal service from a local team who know every estate, industrial park, and approach road around the Haven.\n\nWhether you have woken up to a flat tyre on your driveway, need fresh car or 4x4 tyres ahead of an MOT, or run commercial vans around Milford Marina and local industrial estates, we bring the tyre bay straight to you—including evenings and 24/7 emergency callouts.",
        coverage_details:
          'Full local coverage across Milford Haven town centre, Milford Marina, Hubberston, Hakin, Steynton, Thornton, and surrounding SA73 postcodes.',
        roads_covered: 'A4076 (Milford Haven to Haverfordwest), B4325, Great North Road, and local town & marina routes.',
        image_url: '/images/area-milford-haven.webp',
        image_alt: 'Mobile tyre fitting service operating across Milford Haven SA73',
        faqs: [
          {
            question: 'Are you genuinely based in Milford Haven?',
            answer:
              "Yes. MR GS MOBILE TYRES LTD is registered and based at 25 Wentworth Close, Hubberston, Milford Haven, Wales, SA73 3SF. Please note we operate as a mobile service—we come to your vehicle rather than operating a walk-in shopfront.",
          },
          {
            question: 'How quickly can you fit tyres in Milford Haven?',
            answer:
              'For emergency callouts we aim to respond as swiftly as availability allows, and for non-stock tyre sizes we routinely order in and fit at your Milford Haven address the very next day.',
          },
          {
            question: 'Do you cover commercial yards around Milford Haven?',
            answer:
              'Yes—we offer daytime and after-hours van and fleet tyre fitting for local Milford Haven tradespeople and industrial businesses.',
          },
        ],
        is_primary_base: 1,
        seo_title: 'Mobile Tyre Fitting Milford Haven SA73 | 24/7 Callout',
        meta_description:
          "Local 24/7 mobile tyre fitting in Milford Haven (SA73). Home, workplace, fleet, and roadside emergency tyre replacement by Mr G's Mobile Tyres LTD.",
        sort_order: 1,
      },
      {
        slug: 'hubberston',
        name: 'Hubberston & Hakin',
        region: 'Milford Haven, Pembrokeshire',
        postcode_prefix: 'SA73 3',
        short_description:
          'Immediate mobile tyre fitting right on your doorstep in Hubberston and Hakin—our immediate home neighbourhood in Milford Haven.',
        hero_heading: 'Mobile Tyre Fitting in Hubberston & Hakin',
        hero_subheading:
          'Fast, friendly driveway tyre fitting, puncture inspections, and tyre supply across Hubberston, Hakin, and western Milford Haven.',
        content:
          "Operating directly from Wentworth Close in Hubberston (SA73 3SF), Mr G's Mobile Tyres LTD is your true neighbourhood mobile tyre specialist for Hubberston and Hakin. Instead of nursing a slow puncture across town or sitting in a garage reception, let us visit your home driveway at a time that works for you.\n\nWe fit tyres for family cars, commuter vehicles, 4x4s, and work vans right across Hubberston and Hakin—offering competitive pricing, honest puncture assessments, and reliable tyre ordering whenever a specific size is needed.",
        coverage_details:
          'Immediate local response throughout Hubberston, Hakin, Gelliswick, and surrounding SA73 residential streets.',
        roads_covered: 'Hubberston Road, Hakin Point approaches, Victoria Road, and routes connecting to the A4076.',
        image_url: '/images/service-mobile-fitting.webp',
        image_alt: 'Driveway mobile tyre fitting and puncture inspection in Hubberston, Milford Haven',
        faqs: [
          {
            question: 'Can I drop in to Wentworth Close without an appointment?',
            answer:
              'No—25 Wentworth Close is our registered administrative address. We operate strictly as a mobile fitting service and come directly to your home, workplace, or roadside location.',
          },
          {
            question: 'Can you fit tyres in the evening after I get home from work?',
            answer:
              'Yes—we offer flexible after-hours fitting slots subject to availability. Submit your preferred time in our booking form and we will confirm directly.',
          },
        ],
        is_primary_base: 0,
        seo_title: 'Mobile Tyre Fitting Hubberston & Hakin (SA73)',
        meta_description:
          "Doorstep mobile tyre fitting, puncture repair, and new tyres in Hubberston & Hakin, Milford Haven. Call Mr G's Mobile Tyres LTD on 07709 935346.",
        sort_order: 2,
      },
      {
        slug: 'pembrokeshire',
        name: 'Pembrokeshire & Regional A-Roads',
        region: 'West Wales (Dyfed-Powys Area)',
        postcode_prefix: 'SA61–SA73',
        short_description:
          'Mobile tyre fitting, after-hours commercial fleet support, and 24/7 emergency A-road tyre assistance across Pembrokeshire.',
        hero_heading: 'Mobile Tyre Fitting & 24/7 Emergency Callouts Across Pembrokeshire',
        hero_subheading:
          'Reliable roadside and on-site mobile tyre services across Pembrokeshire routes, workplaces, and homes—dispatched from Milford Haven.',
        content:
          "From busy commuter A-roads to rural coastal lanes and commercial yards, Mr G's Mobile Tyres LTD supports drivers and local fleets beyond Milford Haven across Pembrokeshire. We have firsthand experience handling urgent late-night A-road callouts—including working safely on high-risk carriageways alongside Dyfed-Powys Police—as well as scheduled after-hours fleet maintenance for local Pembrokeshire businesses.\n\nBecause travel distance and tyre stock vary by postcode, please enter your exact postcode when booking online or call 07709 935346 and we will confirm coverage, callout fee (if applicable), and ETA clearly before dispatching.",
        coverage_details:
          'Dispatched from Milford Haven across Pembrokeshire and surrounding West Wales routes. Exact outer-postcode availability and callout radius are confirmed upon enquiry and can be tailored by the business in Admin.',
        roads_covered: 'A4076, A40, A477, and connecting Pembrokeshire commuter and coastal routes (confirmed on callout).',
        image_url: '/images/area-pembrokeshire.webp',
        image_alt: '24/7 emergency roadside mobile tyre van serving Pembrokeshire A-roads',
        faqs: [
          {
            question: 'How do I check if you cover my exact Pembrokeshire postcode?',
            answer:
              'Enter your postcode in our booking request form or call 07709 935346 directly. We will confirm coverage, tyre stock, and an arrival estimate straight away.',
          },
          {
            question: 'Do you respond to emergencies on major A-roads in Pembrokeshire?',
            answer:
              'Yes—we respond to 24/7 emergency callouts on Pembrokeshire A-roads where it is safe to work on the vehicle. Always prioritise personal safety and call us immediately from a safe position.',
          },
          {
            question: 'Can Pembrokeshire businesses arrange fleet tyre fitting?',
            answer:
              'Yes. We support local Pembrokeshire commercial operators with after-hours and on-site van and fleet tyre supply and fitting.',
          },
        ],
        is_primary_base: 0,
        seo_title: 'Mobile Tyre Fitting Pembrokeshire | 24/7 Roadside & Fleet Tyres',
        meta_description:
          "24/7 emergency roadside tyre callouts, doorstep fitting, and commercial fleet tyres across Pembrokeshire from Mr G's Mobile Tyres LTD.",
        sort_order: 3,
      },
    ];

    for (const loc of locationsData) {
      await execRun(
        `INSERT INTO locations (
          slug, name, region, postcode_prefix, short_description, hero_heading, hero_subheading,
          content, coverage_details, roads_covered, image_url, image_alt, faqs_json,
          is_primary_base, seo_title, meta_description, sort_order, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          loc.slug,
          loc.name,
          loc.region,
          loc.postcode_prefix,
          loc.short_description,
          loc.hero_heading,
          loc.hero_subheading,
          loc.content,
          loc.coverage_details,
          loc.roads_covered,
          loc.image_url,
          loc.image_alt,
          JSON.stringify(loc.faqs),
          loc.is_primary_base,
          loc.seo_title,
          loc.meta_description,
          loc.sort_order,
        ]
      );
    }
    console.log(`Seeded ${locationsData.length} locations.`);
  }

  // 6. Seed Verified Testimonials ONLY (Verbatim from Mr G's Mobile Tyres LTD Facebook page)
  const testimonialsCount = Number((await queryOne('SELECT COUNT(*) as count FROM testimonials'))?.count || 0);
  if (testimonialsCount === 0) {
    const reviews = [
      {
        author_name: 'Teagan Brinson',
        rating: 5,
        review_text:
          "Great service! I called at 10pm and they didn't have the tyre I needed in stock, but they ordered it in and came out and fitted it for me the next day. Really helpful and reliable service. Would definitely recommend!",
        source: 'Facebook',
        review_date: '19 September',
        sort_order: 1,
      },
      {
        author_name: 'Jack Mawang Griffiths',
        rating: 5,
        review_text: 'Fast service great prices and comes to your door very ideal top bloke A*',
        source: 'Facebook',
        review_date: '2 July',
        sort_order: 2,
      },
      {
        author_name: 'Jack Rozblat',
        rating: 5,
        review_text:
          'amazing service fitted me in really quick also cheaper than any garage around and came to my house to fit them',
        source: 'Facebook',
        review_date: '2 July',
        sort_order: 3,
      },
    ];

    for (const r of reviews) {
      await execRun(
        `INSERT INTO testimonials (author_name, rating, review_text, source, review_date, is_verified, is_published, sort_order)
         VALUES (?, ?, ?, ?, ?, 1, 1, ?)`,
        [r.author_name, r.rating, r.review_text, r.source, r.review_date, r.sort_order]
      );
    }
    console.log(`Seeded ${reviews.length} verified Facebook testimonials.`);
  }

  // 7. Seed FAQs (Comprehensive, strictly honest & verified)
  const faqsCount = Number((await queryOne('SELECT COUNT(*) as count FROM faqs'))?.count || 0);
  if (faqsCount === 0) {
    const faqsData = [
      {
        category: 'Mobile Tyre Fitting',
        question: 'How does mobile tyre fitting work?',
        answer:
          "Instead of you driving to a garage and waiting around, Mr G's Mobile Tyres LTD comes directly to your home driveway, workplace, or safe roadside location in our equipped mobile fitting van. We remove the old tyre, fit your new or repaired tyre, check pressures, and torque the wheel nuts safely on site.",
        is_featured: 1,
        sort_order: 1,
      },
      {
        category: 'Mobile Tyre Fitting',
        question: 'Is mobile tyre fitting more expensive than a traditional garage?',
        answer:
          'We keep our pricing fair and highly competitive locally—verified customers have noted our service being cheaper than fixed garages around Milford Haven while also saving you the fuel and time of travelling to a depot.',
        is_featured: 1,
        sort_order: 2,
      },
      {
        category: 'Tyre Sizes',
        question: 'How do I find my tyre size before booking?',
        answer:
          'Check the rubber sidewall of your tyre for a sequence of numbers and letters such as 205/55 R16 91V (width / profile / rim diameter / load & speed rating). If you are unsure, take a clear photo of the sidewall and send it via WhatsApp to 07709 935346.',
        is_featured: 1,
        sort_order: 3,
      },
      {
        category: 'Tyre Replacement',
        question: 'What if you do not have my specific tyre size in stock today?',
        answer:
          'We can order specialist or non-stock tyres promptly from our suppliers and return to your home or workplace to fit them—often the very next day, even for late-evening enquiries.',
        is_featured: 1,
        sort_order: 4,
      },
      {
        category: 'Emergency Assistance',
        question: 'Do you offer 24/7 emergency roadside tyre callouts?',
        answer:
          'Yes. We provide 24/7 emergency tyre callouts, including late-night roadside assistance on Pembrokeshire A-roads and local routes. For urgent breakdowns, please call 07709 935346 immediately rather than waiting for an email reply.',
        is_featured: 1,
        sort_order: 5,
      },
      {
        category: 'Booking Appointments',
        question: 'Does submitting the online booking form automatically confirm my appointment?',
        answer:
          'No. Submitting the booking form logs your vehicle, tyre size, and preferred time slot securely and gives you a unique booking reference. We then contact you directly to verify tyre stock, pricing, and confirm your exact appointment slot.',
        is_featured: 1,
        sort_order: 6,
      },
      {
        category: 'Puncture Repair',
        question: 'Can my flat tyre be repaired instead of replaced?',
        answer:
          'If the puncture is a clean penetration inside the central tread area and the tyre has not been driven flat, an internal repair meeting UK BS AU 159 standards is often possible. Sidewall damage, bulges, or tyres driven flat must be replaced for safety.',
        is_featured: 0,
        sort_order: 7,
      },
      {
        category: 'Service Coverage',
        question: 'Which areas do you cover?',
        answer:
          'We are based in Hubberston, Milford Haven (SA73 3SF) and cover Milford Haven, Hubberston, Hakin, and Pembrokeshire routes. Enter your postcode when requesting a booking or call 07709 935346 to confirm coverage for your exact location.',
        is_featured: 0,
        sort_order: 8,
      },
      {
        category: 'Availability',
        question: 'Do you offer evening or after-hours fitting for busy commuters and commercial fleets?',
        answer:
          'Yes. Alongside 24/7 emergency callouts, we support flexible after-hours appointments—including out-of-hours fleet tyre supply and fitting for local businesses.',
        is_featured: 0,
        sort_order: 9,
      },
      {
        category: 'Payment Methods',
        question: 'What payment methods do you accept?',
        answer:
          'Accepted payment options are confirmed directly when we verify your booking and quote. (Business owner note: exact accepted payment methods can be updated anytime in Admin > Business Information.)',
        is_featured: 0,
        sort_order: 10,
      },
      {
        category: 'Mobile Tyre Fitting',
        question: 'Do I need to be present when the technician arrives?',
        answer:
          'We need access to the vehicle keys (if locking wheel nuts are inside or the vehicle needs repositioning) and your locking wheel nut key. As long as safe access is arranged, fitting at your home or workplace is quick and straightforward.',
        is_featured: 0,
        sort_order: 11,
      },
      {
        category: 'Tyre Replacement',
        question: 'Do you have a physical garage I can drive into?',
        answer:
          'No—our registered office at 25 Wentworth Close, Hubberston, Milford Haven is our administrative base. We operate as a dedicated mobile tyre fitting service and come directly to you.',
        is_featured: 0,
        sort_order: 12,
      },
    ];

    for (const f of faqsData) {
      await execRun(
        `INSERT INTO faqs (category, question, answer, is_featured, sort_order, is_published)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [f.category, f.question, f.answer, f.is_featured, f.sort_order]
      );
    }
    console.log(`Seeded ${faqsData.length} FAQs.`);
  }

  // 8. Seed Pages (All 11 website pages editable via Admin Page Manager)
  const pagesCount = Number((await queryOne('SELECT COUNT(*) as count FROM pages'))?.count || 0);
  if (pagesCount === 0) {
    const pagesData = [
      {
        slug: 'home',
        title: 'Home',
        hero_heading: '24/7 Mobile Tyre Fitting Straight to Your Door or Roadside',
        hero_subheading:
          "Mr G's Mobile Tyres LTD brings fast, reliable mobile tyre fitting, new tyre supply, commercial fleet support, and round-the-clock emergency roadside tyre assistance across Milford Haven and Pembrokeshire.",
        hero_image: '/images/hero-mobile-tyre.webp',
        hero_image_alt: "Mr G's Mobile Tyres LTD mobile tyre fitting van attending a vehicle",
        cta_text: 'Book a Tyre Service',
        cta_link: '/book',
        content_json: JSON.stringify({
          badge: '24/7 Mobile Tyre Specialist • Milford Haven & Pembrokeshire',
          introTitle: 'Reliable Mobile Tyre Fitting Without the Garage Hassle',
          introText:
            "Based in Hubberston, Milford Haven (SA73), Mr G's Mobile Tyres LTD is a registered local limited company built around straightforward, dependable service. Whether you are stranded on a Pembrokeshire A-road late at night, need a next-day tyre ordered and fitted on your driveway, or run commercial vans needing after-hours tyre support, we come straight to you.",
          whyChooseItems: [
            {
              title: '24/7 Emergency Callouts',
              description:
                'Late-night and round-the-clock roadside response when a sudden blowout or flat tyre leaves you stranded.',
            },
            {
              title: 'We Come to Your Door',
              description:
                'Home driveway, workplace car park, industrial yard, or roadside—no waiting rooms or wasted mornings.',
            },
            {
              title: 'Fast Tyre Sourcing',
              description:
                'Need an uncommon tyre size? We source and order tyres rapidly, frequently fitting at your address the very next day.',
            },
            {
              title: 'Competitive Local Pricing',
              description:
                'Honest, fair local rates—praised by verified Milford Haven customers for beating traditional garage prices.',
            },
            {
              title: 'Cars, 4x4s & Commercial Fleets',
              description:
                'From everyday hatchbacks and SUVs to after-hours commercial van and fleet tyre supply & fitting.',
            },
            {
              title: '100% Recommended Locally',
              description:
                'Trusted across Milford Haven and Pembrokeshire with a 100% recommend rating on Facebook.',
            },
          ],
          howItWorksSteps: [
            {
              step: '01',
              title: 'Book Online or Call 07709 935346',
              description:
                'Tell us your tyre size, vehicle, and location—or call directly for immediate 24/7 roadside assistance.',
            },
            {
              step: '02',
              title: 'We Confirm Stock & Arrival Time',
              description:
                'We verify tyre availability (or arrange prompt ordering), give a clear quote, and confirm your fitting slot.',
            },
            {
              step: '03',
              title: 'Mobile Fitting at Your Location',
              description:
                'Our equipped mobile van arrives at your home, workplace, or roadside to fit and safety-check your tyres.',
            },
            {
              step: '04',
              title: 'Back on the Road Safely',
              description:
                'Pressures verified, wheel nuts torqued accurately, and you are safely back on the move with zero garage delay.',
            },
          ],
          ctaBannerHeading: 'Need a Mobile Tyre Fitter in Milford Haven or Pembrokeshire?',
          ctaBannerText:
            'Request a booking online in under 2 minutes—or call 07709 935346 right now for 24/7 emergency roadside assistance.',
        }),
        seo_title: "Mr G's Mobile Tyres LTD | 24/7 Mobile Tyre Fitting Milford Haven & Pembrokeshire",
        meta_description:
          "Fast, competitive mobile tyre fitting at your home, workplace, or roadside across Milford Haven and Pembrokeshire. 24/7 emergency callouts, new tyres, and van fleet support.",
      },
      {
        slug: 'about',
        title: 'About Us',
        hero_heading: "About Mr G's Mobile Tyres LTD",
        hero_subheading:
          'A dedicated local mobile tyre fitting company based in Milford Haven, built on rapid response, honest pricing, and turning up when drivers need help most.',
        hero_image: '/images/about-technician.webp',
        hero_image_alt: "Mr G's Mobile Tyres LTD mobile tyre fitting team in Milford Haven",
        cta_text: 'Request a Mobile Tyre Service',
        cta_link: '/book',
        content_json: JSON.stringify({
          storyHeading: 'Built for Local Drivers, Commuters & Commercial Fleets',
          storyParagraphs: [
            "MR GS MOBILE TYRES LTD (Company No. 17252325) is an active UK private limited company based in Hubberston, Milford Haven, Pembrokeshire. Founded to give local motorists and commercial operators a faster, more convenient alternative to traditional fixed tyre depots, we bring professional tyre fitting directly to your doorstep, workplace, or roadside location.",
            "Whether it is a 10pm call for an out-of-stock tyre that needs ordering for next-day driveway fitment, an urgent late-night A-road blowout where roadside safety is paramount, or after-hours tyre supply for a working local fleet, our focus is simple: be reliable, communicate clearly, price fairly, and get the job done properly.",
          ],
          approachHeading: 'Our Approach to Customer Service',
          approachPoints: [
            {
              title: 'Direct, Personal Communication',
              description:
                'When you call or message us, you speak directly with the people doing the work—no national call centres or vague arrival windows.',
            },
            {
              title: 'Honest Advice & Fair Local Rates',
              description:
                'We assess punctures honestly and quote transparently before any work begins, keeping prices competitive for local households and businesses.',
            },
            {
              title: 'Safety First at Home & Roadside',
              description:
                'Every wheel is fitted carefully, pressures checked accurately, and roadside emergencies handled with strict attention to traffic safety.',
            },
            {
              title: 'Flexible Around Real Life',
              description:
                'Tyre problems rarely follow 9-to-5 hours. Our 24/7 emergency availability and after-hours fleet support keep Pembrokeshire moving.',
            },
          ],
          companyFacts: [
            { label: 'Legal Entity', value: 'MR GS MOBILE TYRES LTD' },
            { label: 'Company Number', value: '17252325 (UK Companies House)' },
            { label: 'Operating Base', value: 'Hubberston, Milford Haven, SA73 3SF' },
            { label: 'Service Model', value: '100% Mobile — Home, Work, Fleet & 24/7 Roadside' },
          ],
        }),
        seo_title: "About Mr G's Mobile Tyres LTD | Milford Haven Mobile Tyre Specialists",
        meta_description:
          "Learn about Mr G's Mobile Tyres LTD (Company No. 17252325), our customer-first mobile tyre service in Milford Haven & Pembrokeshire, and our 24/7 emergency support.",
      },
      {
        slug: 'services',
        title: 'Services',
        hero_heading: 'Professional Mobile Tyre Services',
        hero_subheading:
          'Complete doorstep, workplace, commercial fleet, and 24/7 emergency roadside tyre services across Milford Haven and Pembrokeshire.',
        hero_image: '/images/service-new-tyres.webp',
        hero_image_alt: "Range of mobile tyre fitting services offered by Mr G's Mobile Tyres LTD",
        cta_text: 'Book a Service Now',
        cta_link: '/book',
        content_json: JSON.stringify({
          intro:
            'Every service below is delivered directly at your location by our mobile fitting van. Select any service to see how it works, what vehicles are covered, and answers to common questions.',
        }),
        seo_title: "Mobile Tyre Services | Mr G's Mobile Tyres LTD Milford Haven",
        meta_description:
          "Explore mobile tyre fitting, 24/7 emergency tyre assistance, new tyres, tyre replacement, puncture repair, car tyres, and commercial van fleet tyres in Milford Haven & Pembrokeshire.",
      },
      {
        slug: 'areas',
        title: 'Areas We Cover',
        hero_heading: 'Areas We Cover Across Milford Haven & Pembrokeshire',
        hero_subheading:
          'Dispatched directly from our registered base in Hubberston, Milford Haven (SA73 3SF) to homes, workplaces, fleets, and A-roads across Pembrokeshire.',
        hero_image: '/images/area-pembrokeshire.webp',
        hero_image_alt: "Mobile tyre coverage area around Milford Haven and Pembrokeshire",
        cta_text: 'Check Availability & Book',
        cta_link: '/book',
        content_json: JSON.stringify({
          coverageNote:
            'We only list verified operating areas and never publish misleading branch addresses. Our registered operating base is in Hubberston, Milford Haven (SA73 3SF). If your postcode is elsewhere in Pembrokeshire or West Wales, submit a booking enquiry or call 07709 935346 to confirm availability and ETA.',
        }),
        seo_title: "Areas We Cover | Mobile Tyre Fitting Milford Haven & Pembrokeshire",
        meta_description:
          "Check mobile tyre fitting coverage from Mr G's Mobile Tyres LTD across Milford Haven (SA73), Hubberston, Hakin, and Pembrokeshire A-roads.",
      },
      {
        slug: 'booking',
        title: 'Book a Service',
        hero_heading: 'Book Your Mobile Tyre Service',
        hero_subheading:
          'Complete our quick 6-step booking request. We will review your tyre size and preferred slot and contact you directly to confirm availability and pricing.',
        hero_image: '/images/hero-mobile-tyre.webp',
        hero_image_alt: "Book a mobile tyre service with Mr G's Mobile Tyres LTD",
        cta_text: 'Submit Booking Request',
        cta_link: '/book',
        content_json: JSON.stringify({
          emergencyBanner:
            'Stranded at the roadside right now? Call 07709 935346 immediately for urgent 24/7 emergency assistance.',
        }),
        seo_title: "Book Mobile Tyre Fitting | Mr G's Mobile Tyres LTD",
        meta_description:
          "Request a mobile tyre fitting, tyre replacement, puncture repair, or fleet visit online with Mr G's Mobile Tyres LTD in Milford Haven & Pembrokeshire.",
      },
      {
        slug: 'contact',
        title: 'Contact Us',
        hero_heading: "Contact Mr G's Mobile Tyres LTD",
        hero_subheading:
          'Call, WhatsApp, email, or send an enquiry directly to our Milford Haven mobile tyre team.',
        hero_image: '/images/service-van-fleet.webp',
        hero_image_alt: "Contact Mr G's Mobile Tyres LTD in Milford Haven",
        cta_text: 'Call 07709 935346',
        cta_link: 'tel:+447709935346',
        content_json: JSON.stringify({
          registeredAddressNote:
            'Please note: 25 Wentworth Close, Hubberston, Milford Haven, SA73 3SF is our registered office address. We operate strictly as a mobile tyre fitting service and come directly to your vehicle.',
        }),
        seo_title: "Contact Us | Mr G's Mobile Tyres LTD Milford Haven",
        meta_description:
          "Call 07709 935346, WhatsApp, or message Mr G's Mobile Tyres LTD for mobile tyre fitting and 24/7 emergency callouts in Milford Haven & Pembrokeshire.",
      },
      {
        slug: 'faqs',
        title: 'FAQs',
        hero_heading: 'Frequently Asked Questions',
        hero_subheading:
          'Clear, honest answers about mobile tyre fitting, tyre sizes, puncture repairs, emergency callouts, and booking appointments.',
        hero_image: '/images/service-puncture-repair.webp',
        hero_image_alt: 'Frequently asked questions about mobile tyre fitting',
        cta_text: 'Book a Tyre Service',
        cta_link: '/book',
        content_json: JSON.stringify({
          stillHaveQuestions:
            'Cannot find the answer you need? Call or WhatsApp 07709 935346 and we will be happy to advise.',
        }),
        seo_title: "Mobile Tyre Fitting FAQs | Mr G's Mobile Tyres LTD",
        meta_description:
          "Answers to common questions about mobile tyre fitting, finding tyre sizes, puncture repairs, 24/7 callouts, and booking with Mr G's Mobile Tyres LTD.",
      },
      {
        slug: 'gallery',
        title: 'Gallery',
        hero_heading: 'Our Work Gallery',
        hero_subheading:
          "Genuine on-site mobile tyre fitting, roadside callouts, and customer vehicles from Mr G's Mobile Tyres LTD.",
        hero_image: '/images/about-technician.webp',
        hero_image_alt: "Mr G's Mobile Tyres LTD work gallery",
        cta_text: 'Book Your Fitting',
        cta_link: '/book',
        content_json: JSON.stringify({
          emptyStateHeading: 'Genuine Company Work Photos Coming Soon',
          emptyStateBody:
            "We never display unrelated stock photos as our own workmanship. Genuine photographs of Mr G's Mobile Tyres LTD mobile fitting vans, roadside callouts, and completed wheel jobs can be uploaded anytime via the Admin Gallery Manager—and you can view recent job updates on our official Facebook page.",
        }),
        seo_title: "Gallery | Mr G's Mobile Tyres LTD Work & Mobile Fitting Photos",
        meta_description:
          "View genuine mobile tyre fitting work, roadside callouts, and fleet tyre jobs by Mr G's Mobile Tyres LTD in Milford Haven & Pembrokeshire.",
      },
      {
        slug: 'privacy-policy',
        title: 'Privacy Policy',
        hero_heading: 'Privacy Policy',
        hero_subheading: 'How MR GS MOBILE TYRES LTD collects, uses, and protects your personal information under UK GDPR.',
        hero_image: '',
        hero_image_alt: '',
        cta_text: 'Contact Us',
        cta_link: '/contact',
        content_json: JSON.stringify({
          reviewNotice:
            'OWNER / LEGAL REVIEW REQUIRED: This privacy policy template has been pre-populated with verified Companies House details for MR GS MOBILE TYRES LTD. Please review data retention periods, ICO registration details (if applicable), and third-party processors with the business owner or a qualified UK legal advisor before publishing live.',
          lastUpdated: 'Pending owner confirmation',
          sections: [
            {
              heading: '1. Data Controller Details',
              body: 'MR GS MOBILE TYRES LTD (UK Company Number: 17252325), Registered Office: 25 Wentworth Close, Hubberston, Milford Haven, Wales, SA73 3SF. Email: mrgsmobiletyres@gmail.com. Telephone: +44 7709 935346.',
            },
            {
              heading: '2. Personal Data We Collect',
              body: 'When you submit a booking request or contact enquiry through this website, we collect the information you voluntarily provide: your name, telephone number, email address, vehicle details (make, model, registration, vehicle type), tyre size and service requirements, service address/postcode, access instructions, and preferred appointment time.',
            },
            {
              heading: '3. How We Use Your Data',
              body: 'We use your personal data strictly to respond to enquiries, check tyre stock and pricing, confirm and deliver mobile tyre fitting services at your specified location, maintain booking records, and comply with legal or accounting obligations.',
            },
            {
              heading: '4. Lawful Basis (UK GDPR)',
              body: 'We process your data on the lawful bases of performing or taking steps to enter into a service contract with you, our legitimate business interests in answering enquiries and scheduling work, and compliance with statutory obligations.',
            },
            {
              heading: '5. Storage, Security & Retention',
              body: 'Website booking and enquiry records are stored in a secured database accessible only to authorised administrators. [Owner Review Required: confirm your exact retention period in years for customer booking and invoice records, e.g. 6 years for HMRC accounting compliance and 12–24 months for uncompleted enquiries.]',
            },
            {
              heading: '6. Your Rights',
              body: 'Under UK GDPR, you have the right to request access to, correction of, or deletion of your personal data, and to lodge a complaint with the Information Commissioner\'s Office (ICO) at ico.org.uk. To exercise your rights, email mrgsmobiletyres@gmail.com.',
            },
          ],
        }),
        seo_title: "Privacy Policy | Mr G's Mobile Tyres LTD",
        meta_description: "Privacy Policy for MR GS MOBILE TYRES LTD covering UK GDPR data handling for mobile tyre bookings and enquiries.",
      },
      {
        slug: 'cookie-policy',
        title: 'Cookie Policy',
        hero_heading: 'Cookie Policy',
        hero_subheading: 'Information about the essential cookies used on the Mr G\'s Mobile Tyres LTD website.',
        hero_image: '',
        hero_image_alt: '',
        cta_text: 'Contact Us',
        cta_link: '/contact',
        content_json: JSON.stringify({
          reviewNotice:
            'OWNER / LEGAL REVIEW REQUIRED: If you later add Google Analytics, Meta Pixel, or third-party marketing trackers, update this policy and implement an active opt-in cookie consent banner in line with UK PECR rules.',
          lastUpdated: 'Pending owner confirmation',
          sections: [
            {
              heading: '1. What Are Cookies?',
              body: 'Cookies are small text files stored on your device by your web browser to keep websites functioning securely and reliably.',
            },
            {
              heading: '2. Strictly Necessary Cookies Used on This Site',
              body: 'Public visitors browsing our website do not receive advertising or tracking cookies. Authorised administrators signing in to /admin receive a single strictly necessary HttpOnly authentication cookie (mrgs_admin_token) used solely to maintain a secure admin session.',
            },
            {
              heading: '3. Third-Party Embedded Content',
              body: 'Where our Contact page embeds a map view (such as Google Maps) or links to external platforms (such as Facebook or WhatsApp), those external providers operate under their own cookie and privacy policies.',
            },
            {
              heading: '4. Managing Cookies',
              body: 'You can control or delete cookies through your browser settings at any time. Disabling strictly necessary cookies will prevent admin login functionality.',
            },
          ],
        }),
        seo_title: "Cookie Policy | Mr G's Mobile Tyres LTD",
        meta_description: "Cookie Policy explaining strictly necessary cookie usage on the Mr G's Mobile Tyres LTD website.",
      },
      {
        slug: 'terms-and-conditions',
        title: 'Terms and Conditions',
        hero_heading: 'Terms and Conditions',
        hero_subheading: 'Service booking terms and website terms of use for MR GS MOBILE TYRES LTD.',
        hero_image: '',
        hero_image_alt: '',
        cta_text: 'Book a Service',
        cta_link: '/book',
        content_json: JSON.stringify({
          reviewNotice:
            'OWNER / LEGAL REVIEW REQUIRED: Please review cancellation policies, callout fees, special-order tyre deposits, warranty terms, and payment terms with the business owner or a UK legal advisor before live commercial launch.',
          lastUpdated: 'Pending owner confirmation',
          sections: [
            {
              heading: '1. About Us',
              body: 'This website is operated by MR GS MOBILE TYRES LTD (Company Number: 17252325), registered at 25 Wentworth Close, Hubberston, Milford Haven, Wales, SA73 3SF.',
            },
            {
              heading: '2. Booking Requests & Confirmation',
              body: 'Submitting an online booking request does not automatically create a confirmed appointment or binding contract. Every request is subject to tyre stock availability, location confirmation, and direct confirmation of pricing and arrival time by Mr G\'s Mobile Tyres LTD.',
            },
            {
              heading: '3. Customer Responsibilities & Safe Access',
              body: 'Customers are responsible for providing accurate tyre size details, ensuring safe and legal access around the vehicle for our mobile van, and supplying any locking wheel nut key required to remove the wheels.',
            },
            {
              heading: '4. Puncture Repairs & Safety',
              body: 'Puncture repairs are only performed where the tyre passes internal safety inspection in accordance with UK BS AU 159 standards. Where a tyre is unsafe to repair, a replacement tyre will be recommended.',
            },
            {
              heading: '5. Pricing, Special Orders & Cancellations [Owner Review Required]',
              body: '[Owner Review Required: Confirm your exact terms regarding callout fees, aborted visit charges if a locking wheel nut key is missing, non-refundable deposits for specialist tyre orders, payment due on completion, and statutory warranty handling.]',
            },
            {
              heading: '6. Governing Law',
              body: 'These terms are governed by the laws of England and Wales.',
            },
          ],
        }),
        seo_title: "Terms and Conditions | Mr G's Mobile Tyres LTD",
        meta_description: "Terms and Conditions for booking mobile tyre fitting services with MR GS MOBILE TYRES LTD.",
      },
    ];

    for (const p of pagesData) {
      await execRun(
        `INSERT INTO pages (
          slug, title, hero_heading, hero_subheading, hero_image, hero_image_alt,
          cta_text, cta_link, content_json, seo_title, meta_description, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          p.slug,
          p.title,
          p.hero_heading,
          p.hero_subheading,
          p.hero_image,
          p.hero_image_alt,
          p.cta_text,
          p.cta_link,
          p.content_json,
          p.seo_title,
          p.meta_description,
        ]
      );
    }
    console.log(`Seeded ${pagesData.length} editable pages.`);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase()
    .then(() => {
      console.log('Database seed complete.');
    })
    .catch((err) => {
      console.error('Database seed failed:', err);
      process.exitCode = 1;
    })
    .finally(() => {
      closeDb();
    });
}
