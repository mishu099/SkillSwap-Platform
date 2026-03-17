import Skill from '../models/Skill.js';
import connectDB from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const skills = [
  // Programming
  { name: 'javascript', category: 'programming', description: 'Web development programming language', tags: ['web', 'frontend', 'backend'] },
  { name: 'python', category: 'programming', description: 'General-purpose programming language', tags: ['data-science', 'backend', 'ai'] },
  { name: 'react', category: 'programming', description: 'JavaScript library for building user interfaces', tags: ['web', 'frontend', 'ui'] },
  { name: 'node.js', category: 'programming', description: 'JavaScript runtime for backend development', tags: ['backend', 'server', 'api'] },
  { name: 'html', category: 'programming', description: 'Markup language for web pages', tags: ['web', 'frontend'] },
  { name: 'css', category: 'programming', description: 'Styling language for web pages', tags: ['web', 'frontend', 'design'] },
  { name: 'java', category: 'programming', description: 'Object-oriented programming language', tags: ['backend', 'enterprise'] },
  { name: 'c++', category: 'programming', description: 'High-performance programming language', tags: ['systems', 'games'] },
  { name: 'sql', category: 'programming', description: 'Database query language', tags: ['database', 'backend'] },
  { name: 'git', category: 'programming', description: 'Version control system', tags: ['development', 'collaboration'] },

  // Design
  { name: 'graphic design', category: 'design', description: 'Visual communication and design', tags: ['creative', 'visual'] },
  { name: 'ui/ux design', category: 'design', description: 'User interface and experience design', tags: ['web', 'mobile', 'user-centered'] },
  { name: 'adobe photoshop', category: 'design', description: 'Image editing software', tags: ['photo', 'graphic'] },
  { name: 'figma', category: 'design', description: 'Collaborative design tool', tags: ['ui', 'prototyping'] },
  { name: 'illustration', category: 'design', description: 'Digital and traditional illustration', tags: ['art', 'creative'] },
  { name: 'logo design', category: 'design', description: 'Brand identity and logo creation', tags: ['branding', 'graphic'] },

  // Business
  { name: 'project management', category: 'business', description: 'Planning and executing projects', tags: ['leadership', 'organization'] },
  { name: 'excel', category: 'business', description: 'Spreadsheet software and data analysis', tags: ['data', 'analysis'] },
  { name: 'business strategy', category: 'business', description: 'Strategic planning and execution', tags: ['management', 'planning'] },
  { name: 'accounting', category: 'business', description: 'Financial record keeping', tags: ['finance', 'numbers'] },

  // Marketing
  { name: 'digital marketing', category: 'marketing', description: 'Online marketing strategies', tags: ['online', 'advertising'] },
  { name: 'social media marketing', category: 'marketing', description: 'Marketing through social platforms', tags: ['social', 'content'] },
  { name: 'seo', category: 'marketing', description: 'Search engine optimization', tags: ['web', 'google', 'traffic'] },
  { name: 'content writing', category: 'marketing', description: 'Creating engaging written content', tags: ['writing', 'content'] },

  // Languages
  { name: 'english', category: 'languages', description: 'English language proficiency', tags: ['communication', 'speaking'] },
  { name: 'spanish', category: 'languages', description: 'Spanish language proficiency', tags: ['communication', 'speaking'] },
  { name: 'french', category: 'languages', description: 'French language proficiency', tags: ['communication', 'speaking'] },
  { name: 'mandarin', category: 'languages', description: 'Mandarin Chinese language', tags: ['communication', 'speaking'] },
  { name: 'german', category: 'languages', description: 'German language proficiency', tags: ['communication', 'speaking'] },

  // Music
  { name: 'guitar', category: 'music', description: 'Playing guitar', tags: ['instrument', 'performance'] },
  { name: 'piano', category: 'music', description: 'Playing piano', tags: ['instrument', 'performance'] },
  { name: 'singing', category: 'music', description: 'Vocal performance', tags: ['voice', 'performance'] },
  { name: 'music production', category: 'music', description: 'Creating and producing music', tags: ['audio', 'digital'] },

  // Art
  { name: 'drawing', category: 'art', description: 'Traditional and digital drawing', tags: ['creative', 'visual'] },
  { name: 'painting', category: 'art', description: 'Various painting techniques', tags: ['creative', 'visual'] },
  { name: 'sculpture', category: 'art', description: '3D art and sculpture', tags: ['creative', '3d'] },

  // Cooking
  { name: 'baking', category: 'cooking', description: 'Baking breads and pastries', tags: ['food', 'kitchen'] },
  { name: 'italian cooking', category: 'cooking', description: 'Italian cuisine', tags: ['food', 'cuisine'] },
  { name: 'vegan cooking', category: 'cooking', description: 'Plant-based cooking', tags: ['food', 'healthy'] },
  { name: 'pastry making', category: 'cooking', description: 'Creating pastries and desserts', tags: ['food', 'baking'] },

  // Sports
  { name: 'yoga', category: 'sports', description: 'Yoga practice and instruction', tags: ['fitness', 'wellness'] },
  { name: 'personal training', category: 'sports', description: 'Fitness coaching', tags: ['fitness', 'health'] },
  { name: 'swimming', category: 'sports', description: 'Swimming techniques', tags: ['fitness', 'water'] },
  { name: 'martial arts', category: 'sports', description: 'Various martial arts disciplines', tags: ['fitness', 'self-defense'] },

  // Crafts
  { name: 'knitting', category: 'crafts', description: 'Knitting and crochet', tags: ['handmade', 'textile'] },
  { name: 'woodworking', category: 'crafts', description: 'Working with wood', tags: ['handmade', 'building'] },
  { name: 'pottery', category: 'crafts', description: 'Ceramic and pottery making', tags: ['handmade', 'art'] },

  // Writing
  { name: 'creative writing', category: 'writing', description: 'Fiction and creative storytelling', tags: ['literature', 'storytelling'] },
  { name: 'copywriting', category: 'writing', description: 'Persuasive marketing writing', tags: ['marketing', 'content'] },
  { name: 'technical writing', category: 'writing', description: 'Documentation and technical content', tags: ['documentation', 'technical'] },

  // Photography
  { name: 'photography', category: 'photography', description: 'Photo capture and composition', tags: ['camera', 'visual'] },
  { name: 'photo editing', category: 'photography', description: 'Editing and retouching photos', tags: ['photoshop', 'lightroom'] },
  { name: 'portrait photography', category: 'photography', description: 'Portrait and people photography', tags: ['camera', 'people'] },

  // Video
  { name: 'video editing', category: 'video', description: 'Editing and producing videos', tags: ['premiere', 'content'] },
  { name: 'animation', category: 'video', description: 'Creating animations', tags: ['motion', 'creative'] },
  { name: 'videography', category: 'video', description: 'Video production and filming', tags: ['camera', 'production'] },

  // Teaching
  { name: 'tutoring', category: 'teaching', description: 'One-on-one teaching', tags: ['education', 'learning'] },
  { name: 'public speaking', category: 'teaching', description: 'Presentation and speaking skills', tags: ['communication', 'presentation'] }
];

async function seedSkills() {
  try {
    // Connect to database
    await connectDB();

    // Clear existing skills (optional - comment out if you want to keep existing)
    // await Skill.deleteMany({});
    // console.log('Cleared existing skills');

    // Check if skills already exist
    const existingCount = await Skill.countDocuments();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} skills. Skipping seed.`);
      console.log('To re-seed, uncomment the deleteMany line in seedSkills.js');
      process.exit(0);
    }

    // Insert skills
    const inserted = await Skill.insertMany(skills);
    console.log(`✅ Successfully seeded ${inserted.length} skills!`);

    // Show some stats
    const categories = await Skill.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    console.log('\n📊 Skills by category:');
    categories.forEach(cat => {
      console.log(`  ${cat._id}: ${cat.count} skills`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding skills:', error);
    process.exit(1);
  }
}

// Run seed function
seedSkills();
