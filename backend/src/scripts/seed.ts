import "dotenv/config";
import { prisma } from "../config/prisma.js";

const coursesData = [
    {
        name: "B.E. Computer Science and Engineering",
        code: "BE-CSE",
        stream: "Engineering",
        level: "UG",
        duration: "4 Years",
        eligibility: "10+2 with Physics, Chemistry & Mathematics (minimum 50% aggregate)",
        feesRange: "₹1.75L – ₹4.50L / year",
        description:
            "Core undergraduate engineering program covering algorithms, software systems, artificial intelligence, cloud computing, and cybersecurity.",
        careerOptions: "Software Engineer, Full-Stack Developer, Data Engineer, Cloud Architect"
    },
    {
        name: "B.Tech Artificial Intelligence & Data Science",
        code: "BTECH-AIDS",
        stream: "Engineering",
        level: "UG",
        duration: "4 Years",
        eligibility: "10+2 with Physics, Chemistry & Mathematics (minimum 50% aggregate)",
        feesRange: "₹1.80L – ₹4.25L / year",
        description:
            "Focused curriculum in machine learning, neural networks, statistical modeling, big data pipelines, and applied AI engineering.",
        careerOptions: "AI Engineer, Data Scientist, ML Analyst, BI Specialist"
    },
    {
        name: "B.E. Electronics & Communication Engineering",
        code: "BE-ECE",
        stream: "Engineering",
        level: "UG",
        duration: "4 Years",
        eligibility: "10+2 with Physics, Chemistry & Mathematics (minimum 50% aggregate)",
        feesRange: "₹1.50L – ₹3.75L / year",
        description:
            "Blends embedded systems, VLSI chip design, wireless communications, IoT, and digital signal processing.",
        careerOptions: "Embedded Engineer, VLSI Designer, Telecom Engineer, IoT Developer"
    },
    {
        name: "B.E. Mechanical Engineering",
        code: "BE-MECH",
        stream: "Engineering",
        level: "UG",
        duration: "4 Years",
        eligibility: "10+2 with Physics, Chemistry & Mathematics (minimum 50% aggregate)",
        feesRange: "₹1.25L – ₹3.00L / year",
        description:
            "Comprehensive foundation in thermodynamics, robotics, CAD/CAM manufacturing, EV powertrains, and industrial design.",
        careerOptions: "Design Engineer, Automotive Specialist, Robotics Engineer, Production Manager"
    },
    {
        name: "MBBS (Bachelor of Medicine & Surgery)",
        code: "MED-MBBS",
        stream: "Medical",
        level: "UG",
        duration: "5.5 Years",
        eligibility: "10+2 with Physics, Chemistry, Biology & valid NEET-UG qualification",
        feesRange: "₹12L – ₹25L / year",
        description:
            "Recognized medical degree combining pre-clinical sciences, hospital rotations, and a compulsory 1-year rotatory internship.",
        careerOptions: "Physician, Surgeon, Medical Researcher, Specialist Doctor (after PG)"
    },
    {
        name: "B.Sc. Nursing",
        code: "AHS-NURS",
        stream: "Allied Health",
        level: "UG",
        duration: "4 Years",
        eligibility: "10+2 with Physics, Chemistry, Biology & English (minimum 45%)",
        feesRange: "₹95K – ₹2.00L / year",
        description:
            "Clinical and community nursing program with hands-on hospital training across medical, surgical, pediatric, and ICU care.",
        careerOptions: "Registered Nurse, ICU Specialist, Nurse Educator, Clinical Coordinator"
    },
    {
        name: "B.Pharm (Bachelor of Pharmacy)",
        code: "AHS-PHARM",
        stream: "Allied Health",
        level: "UG",
        duration: "4 Years",
        eligibility: "10+2 with Physics, Chemistry & Biology/Mathematics (minimum 50%)",
        feesRange: "₹1.10L – ₹2.25L / year",
        description:
            "Covers pharmaceutics, pharmacology, medicinal chemistry, clinical research, and regulatory affairs.",
        careerOptions: "Pharmacist, Clinical Research Associate, QA Analyst, Regulatory Officer"
    },
    {
        name: "BBA (Bachelor of Business Administration)",
        code: "MGMT-BBA",
        stream: "Management",
        level: "UG",
        duration: "3 Years",
        eligibility: "10+2 in any stream from a recognized board",
        feesRange: "₹75K – ₹2.10L / year",
        description:
            "Prepares students for corporate leadership with courses in finance, marketing, HR, business analytics, and entrepreneurship.",
        careerOptions: "Business Analyst, Marketing Executive, Operations Associate, Founder"
    },
    {
        name: "B.Com (Accounting & Finance)",
        code: "ARTS-BCOM",
        stream: "Arts & Science",
        level: "UG",
        duration: "3 Years",
        eligibility: "10+2 in Commerce or any stream with Mathematics/Accountancy",
        feesRange: "₹60K – ₹1.50L / year",
        description:
            "Strong foundation in corporate accounting, taxation, auditing, banking, and financial markets.",
        careerOptions: "Chartered Accountant Track, Tax Consultant, Financial Analyst, Auditor"
    },
    {
        name: "B.Sc. Computer Science",
        code: "ARTS-BSC-CS",
        stream: "Arts & Science",
        level: "UG",
        duration: "3 Years",
        eligibility: "10+2 with Mathematics or Computer Science",
        feesRange: "₹55K – ₹1.35L / year",
        description:
            "Practical undergraduate science degree covering programming, web development, databases, and software testing.",
        careerOptions: "Software Developer, Web Designer, QA Engineer, IT Support Analyst"
    }
];

const collegesData = [
    {
        name: "Sathyabama Institute of Science and Technology",
        shortName: "Sathyabama University",
        slug: "sathyabama-institute-of-science-and-technology",
        city: "Chennai",
        state: "Tamil Nadu",
        type: "Deemed University",
        category: "Engineering",
        accreditation: "NAAC A++ | NIRF Top 60",
        establishedYear: 1987,
        feesRange: "₹1.75L – ₹3.50L / year",
        website: "https://www.sathyabama.ac.in",
        email: "admissions@sathyabama.ac.in",
        phone: "+91 44 2450 3150",
        address: "Jeppiaar Nagar, Rajiv Gandhi Salai (OMR), Chennai - 600119",
        description:
            "A premier deemed-to-be university in Chennai known for engineering, computing, architecture, allied health sciences, and strong campus placements.",
        highlights: [
            "Dedicated Placement & Training Cell with top IT and core recruiters",
            "Research centers in Space Science, Robotics, and Bio-Nano Technology",
            "Modern residential campus located on Chennai's IT Corridor (OMR)"
        ],
        admissionCriteria: "10+2 marks & SAEEE entrance / counseling slot",
        isFeatured: true,
        courseCodes: ["BE-CSE", "BTECH-AIDS", "BE-ECE", "BE-MECH", "AHS-NURS", "AHS-PHARM", "MGMT-BBA"]
    },
    {
        name: "SRM Institute of Science and Technology (Kattankulathur)",
        shortName: "SRM IST (KTR)",
        slug: "srm-institute-of-science-and-technology-ktr",
        city: "Chennai",
        state: "Tamil Nadu",
        type: "Deemed University",
        category: "Multi-Disciplinary",
        accreditation: "NAAC A++ | UGC Approved",
        establishedYear: 1985,
        feesRange: "₹2.50L – ₹4.75L / year",
        website: "https://www.srmist.edu.in",
        email: "admissions.india@srmist.edu.in",
        phone: "+91 44 2741 7000",
        address: "SRM Nagar, Kattankulathur, Chengalpattu District - 603203",
        description:
            "One of India's largest multidisciplinary private universities offering Engineering, Medicine, Management, Law, and Sciences with global exchange programs.",
        highlights: [
            "Semester Abroad Program with partner universities worldwide",
            "Multi-specialty teaching hospital on the KTR campus",
            "Vibrant student innovation clubs and entrepreneurship incubator"
        ],
        admissionCriteria: "SRMJEEE for Engineering; NEET-UG for MBBS; merit review for UG",
        isFeatured: true,
        courseCodes: ["BE-CSE", "BTECH-AIDS", "BE-ECE", "BE-MECH", "MED-MBBS", "AHS-NURS", "AHS-PHARM", "MGMT-BBA"]
    },
    {
        name: "Vellore Institute of Technology (VIT Vellore)",
        shortName: "VIT Vellore",
        slug: "vellore-institute-of-technology-vellore",
        city: "Vellore",
        state: "Tamil Nadu",
        type: "Deemed University",
        category: "Engineering",
        accreditation: "NAAC A++ | Institution of Eminence",
        establishedYear: 1984,
        feesRange: "₹1.98L – ₹4.90L / year",
        website: "https://vit.ac.in",
        email: "ugadmission@vit.ac.in",
        phone: "+91 416 220 2020",
        address: "Katpadi, Vellore, Tamil Nadu - 632014",
        description:
            "Nationally recognized for its Fully Flexible Credit System (FFCS), high-impact research output, international student diversity, and strong placement records.",
        highlights: [
            "Flexible Credit System allowing custom course and faculty selection",
            "Super-dream and dream placement offers every academic year",
            "372-acre green campus with modern laboratories and hostels"
        ],
        admissionCriteria: "VITEEE rank for B.Tech; merit-based admission for BBA/B.Sc./B.Com",
        isFeatured: true,
        courseCodes: ["BE-CSE", "BTECH-AIDS", "BE-ECE", "BE-MECH", "MGMT-BBA", "ARTS-BCOM", "ARTS-BSC-CS"]
    },
    {
        name: "Saveetha Institute of Medical and Technical Sciences",
        shortName: "Saveetha University",
        slug: "saveetha-institute-of-medical-and-technical-sciences",
        city: "Chennai",
        state: "Tamil Nadu",
        type: "Deemed University",
        category: "Medical",
        accreditation: "NAAC A++ | NIRF Top 30",
        establishedYear: 2005,
        feesRange: "₹1.50L – ₹24.5L / year",
        website: "https://www.saveetha.com",
        email: "admission@saveetha.com",
        phone: "+91 44 6672 6600",
        address: "Saveetha Nagar, Thandalam, Chennai - 602105",
        description:
            "Known for its strong medical, dental, nursing, allied health, law, and engineering schools featuring simulation-based clinical learning.",
        highlights: [
            "High-volume multi-specialty teaching hospital and simulation labs",
            "Flexible project-based learning model in engineering",
            "Strong international research publications across health sciences"
        ],
        admissionCriteria: "NEET-UG for MBBS; 10+2 merit & counseling for Engineering & Allied Health",
        isFeatured: true,
        courseCodes: ["BE-CSE", "BTECH-AIDS", "MED-MBBS", "AHS-NURS", "AHS-PHARM", "MGMT-BBA"]
    },
    {
        name: "PSG College of Technology",
        shortName: "PSG Tech",
        slug: "psg-college-of-technology",
        city: "Coimbatore",
        state: "Tamil Nadu",
        type: "Autonomous",
        category: "Engineering",
        accreditation: "NAAC A | NBA Accredited",
        establishedYear: 1951,
        feesRange: "₹85K – ₹2.25L / year",
        website: "https://www.psgtech.edu",
        email: "principal@psgtech.edu",
        phone: "+91 422 257 2177",
        address: "Avinashi Road, Peelamedu, Coimbatore - 641004",
        description:
            "Historic autonomous engineering institution in Coimbatore renowned for industry-integrated labs, strong alumni network, and consistent core placements.",
        highlights: [
            "Industry-sponsored centers of excellence across manufacturing and IT",
            "High academic rigor with autonomous curriculum updates",
            "Located in the industrial hub of Coimbatore"
        ],
        admissionCriteria: "TNEA counseling / Management quota review as per norms",
        isFeatured: false,
        courseCodes: ["BE-CSE", "BE-ECE", "BE-MECH", "BTECH-AIDS"]
    },
    {
        name: "Loyola College",
        shortName: "Loyola Chennai",
        slug: "loyola-college-chennai",
        city: "Chennai",
        state: "Tamil Nadu",
        type: "Autonomous",
        category: "Arts & Science",
        accreditation: "NAAC A++ | NIRF Top 10 (Colleges)",
        establishedYear: 1925,
        feesRange: "₹55K – ₹1.40L / year",
        website: "https://www.loyolacollege.edu",
        email: "admissions@loyolacollege.edu",
        phone: "+91 44 2817 8200",
        address: "Sterling Road, Nungambakkam, Chennai - 600034",
        description:
            "One of Tamil Nadu's top-ranked autonomous arts, commerce, and science colleges celebrated for holistic education and strong career outcomes.",
        highlights: [
            "Consistently ranked among India's Top 10 colleges",
            "Outstanding B.Com, BBA, and Computer Science departments",
            "Active cultural, sports, and community leadership programs"
        ],
        admissionCriteria: "10+2 merit-based admission and department interview",
        isFeatured: false,
        courseCodes: ["MGMT-BBA", "ARTS-BCOM", "ARTS-BSC-CS"]
    }
];

async function main() {
    console.log("Seeding courses...");
    const courseIdByCode = new Map<string, string>();

    for (const courseData of coursesData) {
        const course = await prisma.course.upsert({
            where: { code: courseData.code },
            update: {
                name: courseData.name,
                stream: courseData.stream,
                level: courseData.level,
                duration: courseData.duration,
                eligibility: courseData.eligibility,
                feesRange: courseData.feesRange,
                description: courseData.description,
                careerOptions: courseData.careerOptions,
                isActive: true
            },
            create: {
                ...courseData,
                isActive: true
            }
        });
        if (course.code) {
            courseIdByCode.set(course.code, course.id);
        }
    }

    console.log(`Upserted ${coursesData.length} courses.`);

    console.log("Seeding colleges and course mappings...");
    for (const { courseCodes, ...collegeData } of collegesData) {
        const college = await prisma.college.upsert({
            where: { slug: collegeData.slug },
            update: {
                ...collegeData,
                isActive: true
            },
            create: {
                ...collegeData,
                isActive: true
            }
        });

        for (const code of courseCodes) {
            const courseId = courseIdByCode.get(code);
            if (!courseId) continue;

            await prisma.collegeCourse.upsert({
                where: {
                    collegeId_courseId: {
                        collegeId: college.id,
                        courseId
                    }
                },
                update: {},
                create: {
                    collegeId: college.id,
                    courseId
                }
            });
        }
    }

    console.log(`Upserted ${collegesData.length} colleges with course relationships.`);
}

main()
    .catch((err) => {
        console.error("Seed error:", err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
