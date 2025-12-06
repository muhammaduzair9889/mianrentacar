const axios = require('axios').default;

async function run() {
  try {
    // Login
    const loginRes = await axios.post('http://localhost:3000/api/admin/login', {
      email: 'admin@carrental.com',
      password: 'Admin@123'
    }, { withCredentials: true });

    const setCookie = loginRes.headers['set-cookie'];
    if (!setCookie) {
      console.error('Login did not return set-cookie header.');
      return;
    }
    console.log('Login set-cookie:', setCookie);
    // Pick first cookie string
    const cookie = setCookie.map(c => c.split(';')[0]).join('; ');

    // Create car WITH IMAGES ARRAY
    const carPayload = {
      name: 'Test Car from Script',
      make: 'TestMake',
      model: 'T1',
      year: 2025,
      shortDescription: 'Script-added car',
      description: 'Added via automated test script',
      pricePerDay: 55,
      rentPerDay: 55,
      rentPerWeek: 350,
      rentPerMonth: 1200,
      // ADD IMAGES ARRAY
      images: [
        {
          url: 'https://res.cloudinary.com/dfifdk8if/image/upload/v1764642220/main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr.jpg',
          publicId: 'main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr'
        }
      ],
      features: ['Test Feature 1', 'Test Feature 2'],
      fuelType: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      ac: true,
      isAvailable: true,
      phoneNumber: '+923001234999',
      whatsappNumber: '923001234999',
      engineCapacity: '1.8L',
      mileage: 'Test mileage',
      color: 'Test color'
    };

    const createRes = await axios.post('http://localhost:3000/api/admin/cars', carPayload, {
      headers: { Cookie: cookie }
    });

    console.log('✅ Create response data:', createRes.data);
    
    // Verify the car was created with images array
    if (createRes.data.success && createRes.data.data) {
      const car = createRes.data.data;
      console.log('\n📋 Created Car Details:');
      console.log(`Name: ${car.name}`);
      console.log(`Make: ${car.make}`);
      console.log(`Model: ${car.model}`);
      console.log(`Images count: ${car.images ? car.images.length : 0}`);
      if (car.images && car.images.length > 0) {
        console.log(`First image URL: ${car.images[0].url}`);
      }
    }
    
  } catch (err) {
    console.error('❌ Error:', err && err.response ? (err.response.data || err.response.statusText) : err.message);
    if (err && err.stack) console.error(err.stack);
  }
}

run();