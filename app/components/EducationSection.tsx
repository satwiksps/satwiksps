import Image from "next/image";
import davLogo from "../../public/images/dav-logo.png";
import outrLogo from "../../public/images/outr-logo.png";

const education = [
  {
    school: "Odisha University of Technology and Research, Bhubaneswar, Odisha",
    logo: outrLogo,
    program: "Bachelor of Technology in Electrical Engineering",
    period: "2023 - 2027",
    grade: "8.00 CGPA",
  },
  {
    school: "DAV Public School, Pokhariput, Bhubaneswar, Odisha",
    logo: davLogo,
    program: "Senior Secondary (Class XII)",
    period: "2021 - 2022",
    grade: "91.2%",
  },
  {
    school: "DAV Public School, Pokhariput, Bhubaneswar, Odisha",
    logo: davLogo,
    program: "Secondary (Class X)",
    period: "2019 - 2020",
    grade: "92.6%",
  },
];

export default function EducationSection() {
  return (
    <ul className="entry-list">
      {education.map(({ school, logo, program, period, grade }) => (
        <li key={program} className="entry">
          <Image src={logo} alt="" width={44} height={44} sizes="44px" className="entry-logo" />
          <h3 className="item-title">{school}</h3>
          <p className="entry-role">{program}</p>
          <p className="entry-date">{period}</p>
          <p className="entry-link">{grade}</p>
        </li>
      ))}
    </ul>
  );
}
