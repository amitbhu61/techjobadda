package com.jobportal.service;

import com.jobportal.model.JobPosting;
import com.jobportal.model.Role;
import com.jobportal.model.User;
import com.jobportal.repository.JobPostingRepository;
import com.jobportal.repository.RoleRepository;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Set;

@Service
public class DataInitializationService implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private JobPostingRepository jobPostingRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        initializeRoles();
        initializeAdminUser();
        initializeDummyJobs();
    }

    private void initializeRoles() {
        if (roleRepository.findByName("USER").isEmpty()) {
            Role userRole = new Role();
            userRole.setName("USER");
            roleRepository.save(userRole);
        }

        if (roleRepository.findByName("ADMIN").isEmpty()) {
            Role adminRole = new Role();
            adminRole.setName("ADMIN");
            roleRepository.save(adminRole);
        }
    }

    private void initializeAdminUser() {
        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@techjobadda.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            
            Role adminRole = roleRepository.findByName("ADMIN").orElseThrow();
            Role userRole = roleRepository.findByName("USER").orElseThrow();
            admin.setRoles(Set.of(adminRole, userRole));
            
            userRepository.save(admin);
            System.out.println("Admin user created: username=admin, password=admin123");
        }
    }

    private void initializeDummyJobs() {
        if (jobPostingRepository.count() == 0) {
            // Google Jobs
            createJob("Senior Software Engineer", "Google", "Mountain View, CA", 
                     "$140,000 - $180,000", JobPosting.JobType.FULL_TIME,
                     "Join Google's world-class engineering team to build products that impact billions of users. Work on cutting-edge technologies including AI, machine learning, and cloud computing.",
                     "• Bachelor's degree in Computer Science or equivalent\n• 5+ years of software development experience\n• Proficiency in Java, Python, or C++\n• Experience with distributed systems");

            createJob("Product Manager", "Google", "San Francisco, CA", 
                     "$130,000 - $160,000", JobPosting.JobType.FULL_TIME,
                     "Lead product strategy and development for Google's innovative products. Collaborate with engineers, designers, and data scientists to bring ideas to life.",
                     "• MBA or equivalent experience\n• 3+ years in product management\n• Strong analytical and communication skills\n• Experience with tech products");

            // Microsoft Jobs
            createJob("Frontend Developer", "Microsoft", "Seattle, WA", 
                     "$95,000 - $130,000", JobPosting.JobType.FULL_TIME,
                     "Build amazing user interfaces for Microsoft's cloud services. Work with React, TypeScript, and modern web technologies to create exceptional user experiences.",
                     "• Bachelor's degree in Computer Science\n• 3+ years of frontend development\n• Expert knowledge of React, JavaScript, TypeScript\n• Experience with Azure services");

            createJob("Data Scientist", "Microsoft", "Redmond, WA", 
                     "$110,000 - $145,000", JobPosting.JobType.FULL_TIME,
                     "Apply machine learning and statistical analysis to solve complex business problems. Work with big data to drive insights and innovation across Microsoft products.",
                     "• Master's degree in Data Science, Statistics, or related field\n• 3+ years of experience in data science\n• Proficiency in Python, R, SQL\n• Experience with Azure ML");

            // Amazon Jobs
            createJob("Software Development Engineer", "Amazon", "Austin, TX", 
                     "$105,000 - $140,000", JobPosting.JobType.FULL_TIME,
                     "Build scalable systems for Amazon's e-commerce platform. Work on high-traffic, distributed systems that serve millions of customers worldwide.",
                     "• Bachelor's degree in Computer Science\n• 2+ years of programming experience\n• Knowledge of Java, C++, or Python\n• Understanding of algorithms and data structures");

            createJob("DevOps Engineer", "Amazon", "Denver, CO", 
                     "$100,000 - $135,000", JobPosting.JobType.FULL_TIME,
                     "Maintain and scale Amazon's cloud infrastructure. Automate deployment processes and ensure high availability of critical services.",
                     "• Bachelor's degree in Engineering or related field\n• 3+ years of DevOps experience\n• Experience with AWS, Docker, Kubernetes\n• Knowledge of CI/CD pipelines");

            // Startup Jobs
            createJob("Full Stack Developer", "TechStart Inc", "Austin, TX", 
                     "$75,000 - $95,000", JobPosting.JobType.FULL_TIME,
                     "Join our fast-growing startup to build the next generation of fintech applications. Work across the full stack with modern technologies in an agile environment.",
                     "• 2+ years of full stack development\n• Experience with React and Node.js\n• Knowledge of databases (PostgreSQL, MongoDB)\n• Startup experience preferred");

            createJob("UX Designer", "DesignCorp", "Portland, OR", 
                     "$70,000 - $90,000", JobPosting.JobType.FULL_TIME,
                     "Create intuitive and beautiful user experiences for our mobile and web applications. Conduct user research and translate insights into compelling designs.",
                     "• Bachelor's degree in Design or related field\n• 3+ years of UX design experience\n• Proficiency in Figma, Sketch, Adobe Creative Suite\n• Strong portfolio demonstrating UX process");

            // Contract and Part-time positions
            createJob("React Developer", "WebSolutions LLC", "Remote", 
                     "$50 - $75 per hour", JobPosting.JobType.CONTRACT,
                     "Build responsive web applications using React and modern JavaScript. This is a 6-month contract position with potential for extension.",
                     "• 3+ years of React development\n• Experience with Redux, TypeScript\n• Remote work experience\n• Available for 6-month commitment");

            createJob("Junior Developer", "CodeAcademy", "New York, NY", 
                     "$25 - $35 per hour", JobPosting.JobType.PART_TIME,
                     "Part-time position perfect for students or career changers. Learn and grow while contributing to educational technology projects.",
                     "• Recent graduate or bootcamp completion\n• Basic knowledge of JavaScript, HTML, CSS\n• Eagerness to learn and grow\n• Available 20-25 hours per week");

            createJob("Marketing Intern", "GrowthCorp", "Chicago, IL", 
                     "$15 - $20 per hour", JobPosting.JobType.INTERN,
                     "Support our marketing team with content creation, social media management, and campaign analysis. Great opportunity for marketing students.",
                     "• Currently enrolled in Marketing or related program\n• Social media savvy\n• Strong writing and communication skills\n• Available for 3-month internship");

            // Additional diverse jobs
            createJob("Backend Engineer", "DataFlow Systems", "Boston, MA", 
                     "$90,000 - $120,000", JobPosting.JobType.FULL_TIME,
                     "Design and implement scalable backend systems for our data processing platform. Work with microservices, APIs, and cloud technologies.",
                     "• 4+ years of backend development\n• Experience with microservices architecture\n• Proficiency in Java or Go\n• Knowledge of containerization and orchestration");

            System.out.println("Dummy job data initialized: " + jobPostingRepository.count() + " jobs created");
        }
    }

    private void createJob(String title, String company, String location, String salary, 
                          JobPosting.JobType jobType, String description, String requirements) {
        JobPosting job = JobPosting.builder()
                .title(title)
                .company(company)
                .location(location)
                .salary(salary)
                .jobType(jobType)
                .description(description)
                .requirements(requirements)
                .postedDate(LocalDate.now().minusDays((long) (Math.random() * 30))) // Random date within last 30 days
                .build();
        
        jobPostingRepository.save(job);
    }
}
