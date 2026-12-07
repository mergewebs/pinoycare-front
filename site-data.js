export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const serviceDetails = {
  'Spring cleaning': ['Refresh living spaces and bedrooms', 'Clean kitchen and bathroom surfaces', 'Dust accessible furniture and fixtures', 'Vacuum carpets and mop floors'],
  'Partial cleaning': ['Focus on the rooms you choose', 'Discuss your priorities before cleaning', 'Care for frequently used surfaces', 'Choose a one-time visit or a regular routine'],
  'Window washing': ['Clean accessible interior glass', 'Wipe window frames and sills', 'Discuss access and surface requirements', 'Let more light into your everyday spaces'],
  'Bedroom cleaning': ['Dust furniture and accessible surfaces', 'Clean mirrors and glass surfaces', 'Vacuum carpets and mop floors', 'Tidy the room and empty waste bins'],
  'Apartment cleaning': ['Dust and clean living spaces', 'Clean kitchen surfaces and appliances', 'Refresh bathrooms and bedrooms', 'Vacuum and mop floors'],
  'Bathroom cleaning': ['Clean and sanitize the toilet', 'Wash the bath, shower, and basin', 'Polish mirrors and fixtures', 'Clean tiled surfaces and floors'],
  'Kitchen cleaning': ['Clean counters and work surfaces', 'Wipe down appliance exteriors', 'Clean the sink and taps', 'Vacuum and mop the floor']
};
export const workTypes = ['Any cleaning work', 'Home cleaning', 'Kitchen & bathroom cleaning', 'Deep & upholstery cleaning'];
export const laundryServices = [
  {name:'Laundry by weight', lines:['Laundry', 'by weight'], icon:'&#xea47;', description:'Everyday clothes, towels, and bed linen. A fresh start for your weekly laundry pile.'},
  {name:'Dry cleaning', lines:['Dry', 'cleaning'], icon:'&#xea4c;', description:'A little extra attention for suits, occasion wear, and the pieces you love.'},
  {name:'Delicate fabrics', lines:['Delicate', 'fabrics'], icon:'&#xea42;', description:'Thoughtful care for silks, knits, and fabrics that need a gentler touch.'},
  {name:'Commercial service', lines:['Commercial', 'service'], icon:'&#xea51;', description:'Laundry care for your business. Tell us about your linen, volume, and routine.'},
  {name:'Baby clothes', lines:['Baby', 'clothes'], icon:'&#xea4a;', description:'From tiny outfits to little blankets, discuss gentle care for your baby’s essentials.'},
  {name:'Stain removal', lines:['Stain', 'removal'], icon:'&#xea46;', description:'Spills happen. Share the fabric and the stain so we can discuss the right approach.'}
];
export const serviceOptions = ['Regular cleaning', 'General enquiry', ...Object.keys(serviceDetails), ...laundryServices.map(service => service.name)];
