export interface KaitomItem {
    date: string;
    latitude: number;
    longitude: number;
    location_name: string;
    description: string;
    images: string[];
    full_name: string;
    role: 'mp' | 'province' | 'local';
}
