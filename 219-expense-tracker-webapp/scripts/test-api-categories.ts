import { GET, POST } from '../src/app/api/categories/route';

async function test() {
  // Create Category
  const req = new Request('http://localhost/api/categories', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Food',
      monthlyLimit: 500
    })
  });

  const res = await POST(req);
  const json = await res.json();
  console.log('Category Created:', json);

  // Update Category
  const reqUpd = new Request('http://localhost/api/categories', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Food',
      monthlyLimit: 600
    })
  });

  const resUpd = await POST(reqUpd);
  const jsonUpd = await resUpd.json();
  console.log('Category Updated:', jsonUpd);

  // List Categories
  const resList = await GET();
  const jsonList = await resList.json();
  console.log('Categories List:', jsonList);
}

test();
