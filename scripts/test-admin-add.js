const axios = require('axios').default;
const qs = require('querystring');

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

    // Create car
    const carPayload = {
      name: 'Test Car from Script',
      make: 'TestMake',
      model: 'T1',
      year: 2025,
      shortDescription: 'Script-added car',
      description: 'Added via automated test script',
      pricePerDay: 55,
      imageUrl: 'https://res.cloudinary.com/dfifdk8if/image/upload/v1764642220/main-rent-a-cars-sample/xe6iouzvxm2usjsnqjxr.jpg'
    };

    const createRes = await axios.post('http://localhost:3000/api/admin/cars', carPayload, {
      headers: { Cookie: cookie }
    });

    console.log('Create response data:', createRes.data);
  } catch (err) {
    console.error('Error:', err && err.response ? (err.response.data || err.response.statusText) : err.message);
    if (err && err.stack) console.error(err.stack);
  }
}

run();
