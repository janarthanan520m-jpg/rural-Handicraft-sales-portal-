export const messages = {
  en: {
    brand: "Koodai & Craft",
    tagline: "Handmade stories, shared directly from the village.",
    navigation: { shop: "Explore crafts", artisans: "Meet artisans", howItWorks: "How it works", signIn: "Sign in" },
    hero: { eyebrow: "A kinder marketplace for handmade work", title: "Carry a little piece of home.", body: "Discover thoughtful, hand-finished pieces made by rural artisans and delivered with their stories intact.", primary: "Browse the collection", secondary: "I am an artisan" },
    sections: { featured: "Fresh from the makers", featuredBody: "Small-batch pieces with texture, patience, and a point of view.", values: "Made slowly. Chosen meaningfully.", valuesBody: "Every order keeps traditional craft visible, valued, and moving forward." },
    footer: { note: "A foundation for a fairer way to discover handmade craft.", language: "Language" },
    labels: { secure: "Secure by design", bilingual: "English + தமிழ்", demo: "Module 1 foundation" },
  },
  ta: {
    brand: "கூடை & கைவினை",
    tagline: "கிராமத்திலிருந்து நேரடியாகப் பகிரப்படும் கைவினைக் கதைகள்.",
    navigation: { shop: "கைவினைகளைப் பாருங்கள்", artisans: "கைவினைஞர்களை சந்தியுங்கள்", howItWorks: "எப்படி இயங்குகிறது", signIn: "உள்நுழைக" },
    hero: { eyebrow: "கைவினைப் பணிக்கான அன்பான சந்தை", title: "உங்கள் வீட்டின் ஒரு சிறு பகுதியை எடுத்துச் செல்லுங்கள்.", body: "கிராமப்புற கைவினைஞர்களால் பொறுமையுடன் உருவாக்கப்பட்ட தனித்துவமான பொருட்களையும் அவற்றின் கதைகளையும் கண்டறியுங்கள்.", primary: "தொகுப்பைப் பாருங்கள்", secondary: "நான் ஒரு கைவினைஞர்" },
    sections: { featured: "கைவினைஞர்களிடமிருந்து புதிதாக", featuredBody: "தொட்டு உணரக்கூடிய, சிறு தொகுதிகளில் உருவான பொருட்கள்.", values: "மெதுவாக உருவாக்கப்பட்டது. அர்த்தத்துடன் தேர்ந்தெடுக்கப்பட்டது.", valuesBody: "ஒவ்வொரு ஆர்டரும் பாரம்பரிய கைவினையை மதிப்புடனும் முன்னேற்றத்துடனும் காக்கிறது." },
    footer: { note: "கைவினையை கண்டறிய நியாயமான வழிக்கான அடித்தளம்.", language: "மொழி" },
    labels: { secure: "பாதுகாப்பை மையமாகக் கொண்டது", bilingual: "English + தமிழ்", demo: "தொகுதி 1 அடித்தளம்" },
  },
} as const;

export type Language = keyof typeof messages;
export type Messages = typeof messages.en;
