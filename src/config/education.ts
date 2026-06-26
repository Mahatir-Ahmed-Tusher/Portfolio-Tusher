/**
 * Education and courses configuration
 * Add your educational background and courses here
 */

import type { Education, Course } from '../types';

export const education: readonly Education[] = [
  {
    degree: 'B.Tech in Computer Science and Engineering',
    major: 'Artificial Intelligence',
    institution: 'Vellore Institute of Technology',
    location: 'Vellore, India',
    year: '2022-2026',
    description: 'Relevant coursework: Data Structures, Algorithms, Database Management, Software Engineering, Artificial Intelligence, Machine Learning, Deep Learning, Computer Vision, Natural Language Processing, Computer Networks, Operating Systems, Computer Architecture, Computer Organization, Computer Security, Computer Graphics, Computer Systems, Computer Networks, Operating Systems, Computer Architecture, Computer Organization, Computer Security, Computer Graphics, Computer Systems',
    images: [
      {
        url: 'https://i.postimg.cc/1R7Gt6Qw/image.png',
        alt: 'Vellore Institute of Technology',
        description: 'Amaravati Campus',
      },
    ],
  },
] as const;

export const courses: readonly Course[] = [
  {
    title: 'ML',
    description: 'ML course',
    institution: 'Vellore Institute of Technology',
    location: 'Vellore, India',
    year: '2023-2024',
    images: [
      {
        url: 'https://i.postimg.cc/1R7Gt6Qw/image.png',
        alt: 'ITI',
      },
    ],
  },
  {
    title: '.NET full stack course',
    description: '.NET full stack course',
    institution: 'Digital Egypt Pioneers Initiative - DEPI',
    location: 'Cairo, Egypt',
    year: '2024',
    images: [
      {
        url: 'https://depi.gov.eg/assets/images/proAr.png',
        alt: 'DEPI',
      },
    ],
  },
] as const;
