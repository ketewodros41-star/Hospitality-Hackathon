import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash('password123', 10);

    const hotel = await prisma.hotel.upsert({
        where: { id: 'hotel-1' },
        update: {
            apiKey: 'tenet_test_pk_492021'
        },
        create: {
            id: 'hotel-1',
            name: 'Kuriftu Resort & Spa',
            region: 'Bishoftu',
            apiKey: 'tenet_test_pk_492021'
        }
    });

    const admin = await prisma.user.upsert({
        where: { email: 'admin@kuriftu.com' },
        update: {},
        create: {
            email: 'admin@kuriftu.com',
            password: hashedPassword,
            name: 'Admin User',
            role: 'admin',
            hotelId: hotel.id
        }
    });

    // Seed some rooms
    await prisma.room.upsert({
        where: { id: 'room-101' },
        update: {},
        create: {
            id: 'room-101',
            hotelId: hotel.id,
            type: 'Deluxe Suite',
            baseRate: 4500,
            status: 'available',
            amenitiesJson: JSON.stringify(['WiFi', 'Mini Bar', 'Lake View'])
        }
    });

    console.log('Seeding complete:', { hotel: hotel.name, admin: admin.email });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
