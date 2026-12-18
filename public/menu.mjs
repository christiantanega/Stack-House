export const menu=[
  {id:'classic',name:'The Classic Smash',category:'Burgers',price:950,image:'bacon',tag:'BESTSELLER',desc:'Crispy-edged beef, American cheese, pickles and house sauce on a toasted bun.',ingredients:['Cheese','Pickles','House sauce']},
  {id:'double',name:'The Double Stack',category:'Burgers',price:1350,image:'double',tag:'HOUSE FAVORITE',desc:'Two smashed patties, double American cheese, lettuce and our signature sauce.',ingredients:['Cheese','Lettuce','House sauce']},
  {id:'garden',name:'The Garden Club',category:'Burgers',price:1100,image:'hero',tag:'VEGGIE',desc:'A griddled veggie patty with crisp greens, ripe tomato and garlic mayo.',ingredients:['Greens','Tomato','Garlic mayo']},
  {id:'fries',name:'Loaded Fries',category:'Sides',price:550,image:'fries',desc:'Golden fries finished with garlic sauce, grated cheese and herbs.',ingredients:['Garlic sauce','Cheese','Herbs']},
  {id:'shake',name:'Cookies & Cream',category:'Shakes',price:650,image:'shake',desc:'Hand-spun vanilla ice cream with chocolate cookies and a whipped topping.',ingredients:['Whipped topping']},
  {id:'cola',name:'Ice Cold Coke',category:'Drinks',price:250,image:'cola',desc:'A chilled can of the original Coca-Cola.',ingredients:[]}
];
export const product=id=>menu.find(p=>p.id===id);
export const money=cents=>`$${(cents/100).toFixed(2)}`;
export function priceOrder(lines){
  if(!Array.isArray(lines)||!lines.length||lines.length>100)throw Error('Invalid basket');
  return lines.reduce((total,l)=>{
    const p=product(l?.id);
    if(!p||!Number.isInteger(l.qty)||l.qty<1||l.qty>20||typeof l.extra!=='boolean'||(l.extra&&p.category!=='Burgers')||!Array.isArray(l.omit)||!l.omit.every(i=>p.ingredients.includes(i)))throw Error('Invalid item');
    return total+(p.price+(l.extra?200:0))*l.qty;
  },0);
}
