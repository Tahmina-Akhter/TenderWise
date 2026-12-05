'use strict';
/* Fictional sample data for testing and demo only. Labelled "sample" in the UI. */
const SAMPLES={
tender:[
{p:3,text:'3.1 The bidder shall have at least 5 years of general experience in supply of IT equipment. 3.2 The bidder must have successfully completed two similar contracts in the last five years, each with a value exceeding Tk. 50 lakh.'},
{p:4,text:'4.1 Average annual turnover of the bidder in the last three years shall be at least Tk. 6 crore, supported by audited financial statements. 4.2 Tender Security of Tk. 2 lakh in the form of a pay order or bank guarantee must accompany the bid. 4.3 A valid trade license is mandatory. 4.4 A valid TIN certificate and VAT/BIN registration certificate are mandatory; bids without them shall be rejected.'},
{p:5,text:'5.1 Performance Security of 5% of the contract price shall be furnished by the successful bidder. 5.2 Delivery shall be completed within 90 days of the work order. 5.3 The supplied equipment shall carry a warranty of 2 years. 5.4 Bids must be submitted before 5:00 PM on 20 December 2026. 5.5 Joint ventures, where applicable, must submit a JV agreement. 5.6 The bidder shall submit a signed integrity declaration form. 5.7 The bidder shall not have been blacklisted by any government agency.'}],
docs:[
{name:'Sample – TIN Certificate (valid)',text:'Taxpayer Identification Number (TIN) Certificate. Rahim Traders Ltd. TIN 123456789012.'},
{name:'Sample – Trade License (expired)',text:'Trade License No. 4521. Rahim Traders. Valid until 30 June 2026.'},
{name:'Sample – Pay Order (amount too low)',text:'Pay Order. Tender security amount Tk. 50,000 in favour of the procuring entity.'},
{name:'Sample – Completion Certificate A (value too low)',text:'Completion Certificate. The contract was successfully completed on 10 March 2025. Contract value Tk. 30 lakh.'},
{name:'Sample – Completion Certificate B (valid)',text:'Completion Certificate. The contract was successfully completed on 5 January 2025. Contract value Tk. 60 lakh.'},
{name:'Sample – Audited Financials (unclear)',text:'Audited Financial Statements FY2025. Annual turnover: [figure not legible in scan].'},
{name:'Sample – Company Profile',text:'Company Profile. Rahim Traders Ltd. Established in 2018. Over 8 years of experience in IT equipment supply.'}]};
if(typeof module!=='undefined')module.exports=SAMPLES;
