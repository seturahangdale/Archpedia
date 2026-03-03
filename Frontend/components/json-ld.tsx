import { Category, Project } from "@/types";

export function OrganizationSchema() {
    const schema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "Indian Archpedia",
        "url": "https://indianarchpedia.com",
        "logo": "https://indianarchpedia.com/logo.png",
        "description": "Premium architectural design library for modern Indian homes and commercial spaces.",
        "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+91-9876543210",
            "contactType": "customer service"
        },
        "sameAs": [
            "https://facebook.com/indianarchpedia",
            "https://instagram.com/indianarchpedia",
            "https://linkedin.com/company/indianarchpedia"
        ]
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
    );
}

export function ProjectSchema({ project }: { project: Project }) {
    const schema = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": project.title,
        "description": project.description,
        "image": project.images?.main,
        "brand": {
            "@type": "Brand",
            "name": "Indian Archpedia"
        },
        "category": project.category,
        "offers": {
            "@type": "Offer",
            "url": `https://indianarchpedia.com/projects/${project.id}`,
            "priceCurrency": "INR",
            "availability": "https://schema.org/InStock"
        }
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
    );
}
