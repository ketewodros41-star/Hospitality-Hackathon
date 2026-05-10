import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const hotel = await prisma.hotel.create({
        data: {
            name: 'Kuriftu Resort & Spa',
            region: 'Debre Zeyit',
            status: 'active',
        },
    });

    const room = await prisma.room.create({
        data: {
            hotelId: hotel.id,
            type: 'Deluxe Suite',
            floor: 2,
            status: 'available',
            baseRate: 4500.0,
            amenitiesJson: JSON.stringify(['WiFi', 'Mini Bar', 'Balcony']),
        },
    });

    const guest = await prisma.guest.create({
        data: {
            hotelId: hotel.id,
            name: 'Dave Admin',
            contact: 'dave@example.com',
            loyaltyTier: 'gold',
            preferencesJson: JSON.stringify({ roomType: 'Suite', pillows: 'soft' }),
        },
    });

    console.log({ hotel, room, guest });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
