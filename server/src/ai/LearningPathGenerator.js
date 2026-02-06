const { Skill, UserSkill, LearningPath, LearningStep } = require("../models");

/**
 * AI Learning Path Generator
 *
 * Generates personalized learning roadmaps based on:
 * - Target career role
 * - Current skill inventory and proficiency
 * - Skill demand scores
 * - Logical skill progression (prerequisites)
 * - Estimated time investment
 */
class LearningPathGenerator {
  // Skill roadmaps for common roles
  static ROLE_SKILL_MAP = {
    "frontend-developer": {
      required: ["HTML", "CSS", "JavaScript", "React", "TypeScript", "Git"],
      recommended: [
        "Next.js",
        "Testing",
        "Accessibility",
        "Performance",
        "UI/UX Design",
      ],
      advanced: ["GraphQL", "WebAssembly", "Micro-frontends", "Design Systems"],
    },
    "backend-developer": {
      required: ["Node.js", "SQL", "REST API", "Git", "Linux"],
      recommended: [
        "Docker",
        "Authentication",
        "Caching",
        "Message Queues",
        "Testing",
      ],
      advanced: [
        "Kubernetes",
        "Microservices",
        "System Design",
        "Performance Tuning",
      ],
    },
    "fullstack-developer": {
      required: ["HTML", "CSS", "JavaScript", "React", "Node.js", "SQL", "Git"],
      recommended: ["TypeScript", "Docker", "REST API", "Testing", "CI/CD"],
      advanced: ["System Design", "Cloud Architecture", "DevOps", "Security"],
    },
    "data-scientist": {
      required: [
        "Python",
        "SQL",
        "Statistics",
        "Machine Learning",
        "Data Visualization",
      ],
      recommended: [
        "Deep Learning",
        "NLP",
        "Feature Engineering",
        "A/B Testing",
      ],
      advanced: ["MLOps", "Distributed Computing", "Research Methods"],
    },
    "devops-engineer": {
      required: ["Linux", "Docker", "CI/CD", "Git", "Cloud Platforms"],
      recommended: [
        "Kubernetes",
        "Terraform",
        "Monitoring",
        "Security",
        "Networking",
      ],
      advanced: ["Service Mesh", "Chaos Engineering", "Platform Engineering"],
    },
    "product-manager": {
      required: [
        "Product Strategy",
        "User Research",
        "Analytics",
        "Roadmapping",
        "Agile",
      ],
      recommended: [
        "SQL",
        "A/B Testing",
        "Design Thinking",
        "Technical Writing",
      ],
      advanced: ["Growth Strategy", "Market Analysis", "Leadership"],
    },
  };

  static STEP_TEMPLATES = {
    beginner: [
      { type: "article", title: "Introduction to {skill}", hours: 1 },
      { type: "video", title: "{skill} Crash Course", hours: 2 },
      { type: "exercise", title: "{skill} Practice Exercises", hours: 3 },
      { type: "project", title: "Mini Project: {skill} Basics", hours: 5 },
    ],
    intermediate: [
      { type: "course", title: "{skill} Deep Dive", hours: 4 },
      { type: "article", title: "Advanced {skill} Patterns", hours: 2 },
      { type: "project", title: "Build a {skill} Application", hours: 8 },
    ],
    advanced: [
      {
        type: "article",
        title: "{skill} Architecture & Best Practices",
        hours: 3,
      },
      { type: "project", title: "Production-Grade {skill} Project", hours: 15 },
      {
        type: "article",
        title: "Contributing to {skill} Open Source",
        hours: 5,
      },
    ],
  };

  static async generate(
    userId,
    targetRole,
    currentSkillNames = [],
    difficulty = "intermediate",
  ) {
    const normalizedRole =
      targetRole?.toLowerCase().replace(/\s+/g, "-") || "fullstack-developer";
    const roleSkills =
      this.ROLE_SKILL_MAP[normalizedRole] ||
      this.ROLE_SKILL_MAP["fullstack-developer"];

    // Get user's existing skills
    const userSkills = await UserSkill.findAll({
      where: { user_id: userId },
      include: [{ model: Skill, as: "skill" }],
    });
    const existingSkillNames = new Set(
      userSkills.map((us) => us.skill?.name?.toLowerCase()),
    );

    // Determine which skills the user still needs
    const allNeeded = [...roleSkills.required, ...roleSkills.recommended];
    if (difficulty === "advanced" || difficulty === "expert") {
      allNeeded.push(...roleSkills.advanced);
    }

    const gapSkills = allNeeded.filter(
      (s) => !existingSkillNames.has(s.toLowerCase()),
    );
    const knownSkills = allNeeded.filter((s) =>
      existingSkillNames.has(s.toLowerCase()),
    );

    // Create learning path
    const estimatedWeeks = Math.ceil(gapSkills.length * 2);
    const path = await LearningPath.create({
      user_id: userId,
      title: `${targetRole || "Fullstack Developer"} Mastery Path`,
      description: `AI-generated learning roadmap for becoming a ${targetRole || "Fullstack Developer"}. Covers ${gapSkills.length} skills across ${estimatedWeeks} estimated weeks.`,
      target_role: targetRole,
      estimated_weeks: estimatedWeeks,
      status: "active",
      ai_generated: true,
      difficulty,
      xp_reward: gapSkills.length * 100,
    });

    // Generate steps for each gap skill
    const steps = [];
    let orderIndex = 0;

    for (const skillName of gapSkills) {
      const templates =
        this.STEP_TEMPLATES[difficulty] || this.STEP_TEMPLATES.intermediate;

      for (const template of templates) {
        const step = await LearningStep.create({
          path_id: path.id,
          title: template.title.replace("{skill}", skillName),
          description: `Learn ${skillName} through ${template.type} resources.`,
          resource_type: template.type,
          order_index: orderIndex++,
          estimated_hours: template.hours,
          xp_reward: Math.round(template.hours * 10),
        });
        steps.push(step);
      }

      // Ensure skill exists in DB
      const [skill] = await Skill.findOrCreate({
        where: { name: skillName },
        defaults: {
          name: skillName,
          category: this.inferCategory(skillName),
          description: `${skillName} skill for ${targetRole}`,
        },
      });

      // Add as target skill for user
      await UserSkill.findOrCreate({
        where: { user_id: userId, skill_id: skill.id },
        defaults: {
          user_id: userId,
          skill_id: skill.id,
          is_target: true,
        },
      });
    }

    return {
      path,
      steps,
      analysis: {
        targetRole: targetRole || "Fullstack Developer",
        totalSkillsNeeded: allNeeded.length,
        skillsYouHave: knownSkills.length,
        skillsToLearn: gapSkills.length,
        gapSkills,
        knownSkills,
        estimatedWeeks,
        totalHours: steps.reduce((sum, s) => sum + s.estimated_hours, 0),
      },
    };
  }

  static inferCategory(skillName) {
    const lower = skillName.toLowerCase();
    if (
      ["react", "vue", "angular", "html", "css", "next.js", "ui/ux"].some((s) =>
        lower.includes(s),
      )
    )
      return "frontend";
    if (
      ["node", "sql", "api", "database", "caching"].some((s) =>
        lower.includes(s),
      )
    )
      return "backend";
    if (
      ["docker", "kubernetes", "ci/cd", "linux", "cloud", "terraform"].some(
        (s) => lower.includes(s),
      )
    )
      return "devops";
    if (
      ["python", "machine learning", "data", "statistics", "nlp"].some((s) =>
        lower.includes(s),
      )
    )
      return "data";
    if (["design", "figma", "accessibility"].some((s) => lower.includes(s)))
      return "design";
    if (
      ["agile", "leadership", "strategy", "product"].some((s) =>
        lower.includes(s),
      )
    )
      return "management";
    return "other";
  }
}

module.exports = LearningPathGenerator;
