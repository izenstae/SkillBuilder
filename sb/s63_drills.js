/* ============================================================
   SERIES 63: the drills
   One drill per lesson of s63_course.js, written for this app from
   the public rules: the 1956 Uniform Securities Act as amended by
   NASAA, NASAA's model rules, and the SEC and FINRA rules its
   outline names. Nothing here comes from a prep company's material.
   Before each question stands [step, hint] (steppedDrill, core.js).
   NF_SECTIONS is NASAA's outline: the share of the 60 scored
   questions, and the drills that practise it.
   ============================================================ */
var NF_SECTIONS = [
  { id: "eth", name: "Ethical practices", n: 15, drills: ["nfcomp", "nfcust", "nftrade", "nfconf"] },
  { id: "com", name: "Communication with customers", n: 12, drills: ["nfdisc", "nfacct", "nfcomm"] },
  { id: "ag", name: "Agents", n: 8, drills: ["nfag", "nfag2"] },
  { id: "bd", name: "Broker-dealers", n: 7, drills: ["nfbd", "nfproc"] },
  { id: "rem", name: "Remedies and the Administrator", n: 7, drills: ["nfadm", "nfliab"] },
  { id: "sec", name: "Securities and issuers", n: 5, drills: ["nfsec", "nfsreg", "nfex"] },
  { id: "ia", name: "Investment advisers", n: 3, drills: ["nfia"] },
  { id: "iar", name: "Adviser representatives", n: 3, drills: ["nfiar"] }
];
var NF_DRILLS = (function () {
  var D = {};
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  /* a fixed question, its choices shuffled */
  function mc(q, a, wrong, ex) { return function (r) { return { kind: "choice", question: q, options: lgShuffle([a].concat(wrong), r), answer: a, explain: [ex] }; }; }
  /* one situation out of several, with the same choices each time. list: [situation, answer, why] */
  function rows(q, opts, list) { return function (r) { var x = pick(r, list); return { kind: "choice", question: x[0] + (q ? "<br><b>" + q + "</b>" : ""), options: opts.length > 2 ? lgShuffle(opts, r) : opts.slice(), answer: opts[x[1]], explain: [x[2]] }; }; }
  function tf(list) { return rows("", ["True", "False"], list.map(function (x) { return ["True or false? " + x[0], x[1] ? 0 : 1, x[2]]; })); }
  function drill(id, name, list) { D[id] = steppedDrill(name, 40, list); }
  var YN = ["Yes", "No"];

  drill("nfsec", "Is it a security?", [
    [1, "Is the return fixed by a promise, or does it depend on an investment run by others?"],
    rows("Is it a security?", YN, [
      ["A variable annuity", 0, "Its value depends on investments, so the buyer carries the risk. It is a security."], ["A fixed annuity", 1, "The insurer promises the payment and carries the risk. It is insurance, not a security."],
      ["A whole life policy with a guaranteed cash value", 1, "The insurer carries the risk, so it is insurance."], ["A variable life policy", 0, "The cash value rides on investments. Variable means security."],
      ["An interest in a limited partnership that drills for oil", 0, "The investor puts in money and others do the work."], ["A gold bar kept at home", 1, "Owning a metal is not an investment run by someone else."],
      ["A house bought to live in", 1, "Nothing here depends on another person's efforts to make a profit."], ["A call option on a stock", 0, "An option on a security is itself a security."], ["A corn futures contract", 1, "A commodity futures contract is not a security under the Act."]]),
    [1, "The Howey test has four parts. Which choice is not one of them?"],
    mc("Which is <b>not</b> part of the Howey test for an investment contract?", "A certificate or other written evidence of ownership", ["An investment of money", "An expectation of profit", "Profit that comes from the efforts of others"], "Howey asks for money, a common enterprise, an expected profit, and the efforts of others. Paper is not needed."),
    [1, "Follow the money: who receives what the buyer pays?"],
    rows("What kind of transaction is it?", ["Issuer transaction", "Nonissuer transaction"], [
      ["A company sells new shares to raise money for a factory", 0, "The money goes to the company that issued the shares."], ["One investor sells shares to another on an exchange", 1, "The issuer gets nothing, so it is a nonissuer transaction."],
      ["A founder sells some of their own shares to the public", 1, "The proceeds go to the founder. The company is not paid."], ["A city sells new bonds to pay for a bridge", 0, "The city is the issuer and receives the money."]]),
    [2, "A sale needs value to change hands. Was anything given up?"],
    rows("Under the Act, is this an offer or sale?", YN, [
      ["Giving a customer a bonus share for buying a bond", 0, "The bonus is treated as part of what was bought, so it was sold."], ["A gift of stock that can be assessed for more money later", 0, "Assessable stock given away counts as an offer and a sale, since the holder may have to pay."],
      ["A stock dividend for which holders give nothing", 1, "The holders give no value for it."], ["Pledging shares in good faith as security for a loan", 1, "A bona fide pledge or loan is not a sale."]]),
    [2, "A person can be a legal entity. Three kinds of human are left out because they cannot act for themselves in law."],
    rows("Is it a “person” under the Act?", YN, [
      ["A corporation", 0, "Companies, trusts, governments and individuals are all persons."], ["A minor child", 1, "Minors, the deceased and those a court has declared incompetent are not persons."], ["A city government", 0, "A political subdivision is a person."], ["Someone who has died", 1, "A dead individual is not a person. Their estate is."], ["An unincorporated association", 0, "It is a person, incorporated or not."]]),
    [2, "Guaranteed has a narrow meaning. It never covers a rise in price."],
    mc("Calling a security “guaranteed” means that someone other than the issuer guarantees", "principal, interest or dividends", ["principal and capital gains", "the market price for a stated time", "that the issue is registered"], "It means payment of principal, interest or dividends by a third party. A gain is never guaranteed."),
    [3, "Who runs the thing and who hopes to profit?"],
    rows("Is it a security?", YN, [
      ["A condominium sold together with a rental pool that a manager runs for all the owners", 0, "Money, a pool, hoped-for rent and a manager doing the work: an investment contract."], ["A condominium bought as a holiday home, with no rental plan", 1, "Without the pooled plan it is only real estate."],
      ["A share of a racehorse that a syndicate trains and races for profit", 0, "The investors rely on the syndicate's efforts."], ["Euros bought for a trip", 1, "A currency is not a security."]]),
    [3, "The issuer is whoever issues, or proposes to issue, the security."],
    tf([["The issuer is the person who issues or proposes to issue a security.", true, "Proposing is enough. The broker-dealer that sells it is not the issuer."], ["An offer is made only once a price has been agreed.", false, "An offer is any attempt to dispose of a security for value, or any solicitation of an offer to buy."], ["A warrant is treated as also being an offer of the security it can be turned into.", true, "Selling a right to buy or convert includes an offer of the other security."]])
  ]);

  drill("nfbd", "Broker-dealers", [
    [1, "A firm in the business of trading securities, for others or itself. Four groups are carved out."],
    rows("Is it a broker-dealer under the Act?", YN, [
      ["A firm that buys and sells stock for its customers", 0, "Effecting trades for others as a business is the definition."], ["A firm that trades only for its own account, as a business", 0, "“For the account of others or for its own account” covers both."],
      ["A bank", 1, "Banks, savings institutions and trust companies are left out of the definition."], ["An individual agent of a brokerage firm", 1, "The firm is the broker-dealer. The individual is its agent."], ["A company selling its own new shares", 1, "Issuers are left out of the definition."]]),
    [1, "First question: does the firm have a place of business in the state?"],
    rows("Must the firm register in State A?", YN, [
      ["The firm has an office in State A and deals only with banks there", 0, "An office in the state ends the exception, whoever the customers are."], ["The firm has no office in State A and deals there only with insurance companies", 1, "No place of business and only institutions: not a broker-dealer in that state."],
      ["The firm has no office in State A and opens accounts for three new retail customers who live there", 0, "There is no small number that is free for a broker-dealer's retail customers."], ["The firm has no office in State A and deals there only with other broker-dealers", 1, "Other broker-dealers count with the institutions."]]),
    [1, "Is the customer visiting, or have they moved?"],
    rows("With no office in State B, must the firm register there?", YN, [
      ["An existing customer from State A calls with an order during a holiday in State B", 1, "An existing customer who is only passing through does not trigger registration."], ["An existing customer has moved to State B for good and keeps trading", 0, "They are now a resident, so the firm must register to go on doing business."], ["During a trip to State B the customer introduces a neighbour there, who opens an account", 0, "The neighbour is a new customer who lives in the state."]]),
    [2, "Supervision needs a system on paper and people to run it."],
    mc("A broker-dealer has good written supervisory procedures, but nobody follows them. One of its agents cheats a customer. The firm", "can be sanctioned for failing to supervise", ["is protected by its written procedures", "is liable only if it shared in the profit", "is liable only if a principal knew"], "Procedures must be reasonably designed and actually carried out. Failure to supervise is its own ground for action."),
    [2, "What does the firm file, and where does it go?"],
    rows("Which form is used?", ["Form BD", "Form U4", "Form U5", "Form ADV"], [
      ["A firm registers as a broker-dealer", 0, "BD for broker-dealer."], ["A firm registers a new agent", 1, "U4 is the individual's application."], ["An agent leaves the firm", 2, "U5 reports the end of the connection."], ["A firm registers as an investment adviser", 3, "ADV is the adviser's form."]]),
    [2, "Federal law sets a ceiling here."],
    mc("An Administrator may ask a broker-dealer to keep more net capital than", "nothing: the SEC's requirement is the most a state may ask", ["the SEC requires, if the firm holds customer funds", "the SEC requires, if the firm has retail customers", "FINRA requires, with 30 days' notice"], "States cannot go beyond the SEC's capital, custody, margin, record and bonding rules for broker-dealers."),
    [3, "Two exceptions in one question: check each customer."],
    rows("With no office in State C, must the firm register there?", YN, [
      ["Its State C business is one pension fund, two banks and one retired teacher", 0, "One retail resident is enough, however many institutions stand beside them."], ["It buys securities in State C only from the companies that issue them", 1, "Dealing only with issuers in their own securities is within the exception."], ["Its State C business is two mutual funds and one insurer", 1, "All three are institutions."]]),
    [3, "Each branch must have someone answerable for it."],
    tf([["A broker-dealer must name a registered principal to supervise each type of business it does.", true, "FINRA's supervision rule asks for written procedures and named principals."], ["A small broker-dealer with five agents does not need written procedures.", false, "Size changes how detailed they are, not whether they exist."], ["Hiring an outside compliance firm moves the duty to supervise to that firm.", false, "Tasks can be handed out. Responsibility stays."]])
  ]);

  drill("nfproc", "Registering and keeping records", [
    [1, "Clean applications become effective by themselves after about a month."],
    mc("If the Administrator does nothing, a complete application for registration becomes effective", "at noon on the 30th day after filing", ["at once on filing", "on the next January 1", "at noon on the 10th day after filing"], "Noon on the 30th day, unless a proceeding is pending. The Administrator may allow it sooner."),
    [1, "All of them end on the same day of the year."],
    mc("Registrations of broker-dealers, agents, advisers and their representatives expire", "every December 31, unless renewed", ["one year after they became effective", "every two years", "only when withdrawn"], "The amended Act uses one common date. A security's registration is different: it lasts a year from its own date."),
    [1, "Brokers keep them 3 years, advisers 5."],
    rows("How long must it be kept, at least?", ["3 years", "5 years", "10 years"], [
      ["A broker-dealer's copies of business emails with customers", 0, "Three years for a broker-dealer's communications, the first two within easy reach."], ["An investment adviser's required records", 1, "Five years for advisers, the first two in the office."], ["A broker-dealer's copies of trade confirmations", 0, "Three years."]]),
    [2, "The paper that lets a citizen of the state sue you there."],
    mc("The consent to service of process", "lets the Administrator receive legal papers for the applicant, and is filed once", ["lets the firm choose which court hears a case", "must be renewed every December 31", "is needed only from firms outside the United States"], "It names the Administrator as agent for lawsuits in the state. It stays in force and is not renewed."),
    [2, "Who buys the old firm's remaining time?"],
    mc("A registered firm changes from a partnership to a corporation in July. For the rest of the year the new firm", "files an application but pays no fee", ["pays the full fee again", "pays half the fee", "need not file anything"], "A successor files, and the unexpired part of the year is already paid for."),
    [2, "Something on file has become wrong."],
    mc("A firm finds that its filed application now contains a material inaccuracy. It must", "file a correcting amendment promptly", ["correct it at the next renewal", "wait for the Administrator to ask", "withdraw and apply again"], "Prompt correction, not year-end correction."),
    [3, "Inspections do not need an appointment."],
    tf([["The Administrator may inspect a registered firm's records without a subpoena or a set appointment, within reason.", true, "Reasonable inspections at any time come with registration, even if the office is in another state."], ["Records may be kept electronically if they can be retrieved promptly.", true, "The medium does not matter. Access does."], ["Passing the Series 63 registers you in the state.", false, "The exam is one condition. The state must still grant registration."]]),
    [3, "Leaving takes as long as arriving."],
    mc("Withdrawal of a registration normally takes effect", "30 days after it is filed", ["at once", "on December 31", "one year after it is filed"], "Thirty days, unless a proceeding is started. For a year after that the Administrator can still act on earlier conduct.")
  ]);

  drill("nfag", "Agents: who must register", [
    [1, "An agent is an individual who represents a broker-dealer or an issuer in trades."],
    rows("Is this an agent?", YN, [
      ["An individual who takes customers' orders at a brokerage", 0, "Effecting trades for a broker-dealer is the definition."], ["A brokerage firm", 1, "Only an individual can be an agent. The firm is the broker-dealer."], ["An assistant who files papers and sets appointments", 1, "Clerical work alone does not make an agent."], ["An assistant who takes an order when the broker is out", 0, "Taking orders is effecting trades, whatever the job title says."]]),
    [1, "For someone at a broker-dealer, the type of security does not matter."],
    mc("An individual sells only US Treasury bonds for a broker-dealer. Must they register as an agent?", "Yes, an exempt security does not exempt the agent", ["No, Treasury bonds are exempt", "No, unless they earn commissions", "Only if they sell to individuals"], "The exemption belongs to the security. Anyone who sells for a broker-dealer registers."),
    [1, "Two things must both be registered in the customer's state."],
    mc("An agent wants to take on a new customer who lives in State D. Who must be registered in State D?", "Both the agent and the broker-dealer", ["Only the agent", "Only the broker-dealer", "Neither, if the call is made from another state"], "A firm may not use an unregistered agent, and an agent cannot act without a registered firm."),
    [2, "Working for the issuer is where the exceptions are."],
    rows("Must they register as an agent?", YN, [
      ["An employee of a city who sells the city's own bonds", 1, "Representing the issuer of a government security is left out of the definition."], ["An employee of a bank who sells the bank's own stock", 1, "Bank securities are on the short list of issues whose own staff are left out."], ["A company employee paid a commission to sell its stock to the public", 0, "A nonexempt issue, sold to the public for pay."], ["A company employee who offers its stock to fellow employees, with no commission", 1, "Sales to employees without commission are left out."], ["A company employee paid a commission for selling its stock to fellow employees", 0, "The commission takes the exception away."]]),
    [2, "An agent's registration leans on the firm's."],
    mc("An agent resigns and has not joined a new firm. Their registration is", "not in effect until they are with a registered firm again", ["good until December 31", "good for 90 days", "moved to the Administrator's care, and still usable"], "It is effective only while the agent is associated with a registered broker-dealer or issuer."),
    [2, "One agent, one firm, with a narrow way out."],
    mc("May an agent be registered with two broker-dealers at once?", "Only if the firms are affiliated or the Administrator allows it", ["Yes, with no conditions", "Never", "Yes, if both are FINRA members"], "The rule is one firm, except for affiliated firms or by permission."),
    [3, "Ask what the person does, then who for."],
    rows("Must they register as an agent?", YN, [
      ["A broker-dealer's vice president who also has customers of their own", 0, "Officers who effect trades are agents."], ["A silent partner who put money into a broker-dealer and does nothing else", 1, "Owning a part of the firm is not effecting trades."], ["A receptionist who passes on calls and gives no quotes or advice", 1, "Clerical work alone does not make an agent."], ["A sales assistant who suggests a fund to a caller", 0, "Suggesting a trade is soliciting it."]]),
    [3, "The snowbird rule covers agents too."],
    rows("Must the agent register in the second state?", YN, [
      ["A long-time customer is spending two weeks there and phones in an order", 1, "An existing customer there for a short time does not trigger it."], ["The customer has bought a home there and moved", 0, "A permanent move means registration in the new state."], ["A friend of the customer who lives there wants an account", 0, "A new customer who lives in the state."]])
  ]);

  drill("nfag2", "Agents: after registration", [
    [1, "Form U4 has to stay true after you sign it."],
    mc("An agent moves house. Their Form U4 must be updated within", "30 days", ["10 days", "90 days", "one year, at renewal"], "Thirty days for ordinary changes, 10 for an event that disqualifies someone by law."),
    [1, "Think of crimes, money trouble and complaints. Not private life."],
    rows("Must it be reported on Form U4?", YN, [
      ["A felony charge", 0, "Felony charges and convictions are both reported."], ["A personal bankruptcy two years ago", 0, "Bankruptcies in the last 10 years are reported."], ["A divorce", 1, "Family matters are not on the form."], ["A parking ticket", 1, "Minor traffic matters are not asked for."], ["A conviction for theft, a misdemeanor", 0, "Misdemeanors that involve securities, money or theft are reported."], ["An unpaid court judgment", 0, "Unsatisfied judgments and liens are reported."]]),
    [1, "When an agent changes firms, three parties know about it."],
    mc("An agent leaves Firm 1 for Firm 2. Who must notify the Administrator promptly?", "The agent, Firm 1 and Firm 2", ["Only the agent", "Only Firm 1", "Only Firm 2"], "All three for a broker-dealer's agent. For an adviser representative it is one party only."),
    [2, "Ten years is the look-back. Which offences count?"],
    rows("Can the Administrator use it to deny registration?", YN, [
      ["A felony conviction 7 years ago that had nothing to do with money", 0, "Any felony within 10 years counts."], ["A misdemeanor for securities fraud 4 years ago", 0, "A misdemeanor that involves a security or the securities business counts for 10 years."], ["A misdemeanor for disorderly conduct 2 years ago", 1, "A misdemeanor counts only if it involves a security or the securities business."], ["Having no experience in the industry, and nothing else, after passing the exam", 1, "Lack of experience alone is not enough if training or knowledge qualifies the person."]]),
    [2, "Pay for trades may go only to people registered to earn it."],
    rows("May the agent share a commission with this person?", YN, [
      ["Another registered agent at the same firm", 0, "Both are registered with the same firm."], ["A registered agent at an affiliated broker-dealer", 0, "Firms under common control are allowed."], ["An unregistered friend who sent the customer", 1, "Pay for sending business needs registration."], ["A registered agent at an unrelated firm", 1, "Not the same firm and not under common control."]]),
    [2, "The firm reports the end of a job on its own form."],
    mc("After an agent leaves, the firm must file Form U5 within", "30 days", ["5 days", "60 days", "one year"], "Thirty days, with the reason, and a copy goes to the agent."),
    [3, "Does the employer know, and did it agree in writing?"],
    mc("Before opening a personal brokerage account at another firm, an agent must have", "the employer's prior written consent, and tell the other firm where they work", ["the Administrator's approval", "only the other firm's consent", "nothing, if the account holds only stocks"], "FINRA's rule on outside accounts asks for both, before the account is opened."),
    [3, "The state's reach lasts after the badge is handed in."],
    tf([["An agent who withdrew eight months ago can still be sanctioned for what they did while registered.", true, "The Administrator can act for one year after a withdrawal takes effect."], ["An agent can end an investigation by withdrawing.", false, "Withdrawal does not take effect while a proceeding is pending."], ["Leaving a known felony charge off Form U4 is itself a ground for denial.", true, "A false or incomplete filing is a ground on its own."]])
  ]);

  drill("nfia", "Investment advisers", [
    [1, "Advice about securities, as a business, for pay. All three must be there."],
    rows("Is it an investment adviser?", YN, [
      ["A planner who charges a fee for plans that recommend mutual funds", 0, "Advice on securities, as a business, for compensation."], ["A lawyer who mentions bonds while drawing up a will, at no extra charge", 1, "Lawyers, accountants, teachers and engineers are out if the advice is incidental."], ["An accountant who bills separately for picking stocks", 0, "The advice is no longer incidental."], ["A newspaper with a weekly column on the market", 1, "General, regular publications are left out."], ["A bank", 1, "Banks are left out of the definition."]]),
    [1, "Think in millions of dollars under management: 100 and 110."],
    rows("Where does the adviser register?", ["With the state", "With the SEC", "It may choose"], [
      ["It manages $40 million for individuals", 0, "Under $100 million belongs to the states."], ["It manages $300 million", 1, "At $110 million and above it must be the SEC."], ["It manages $104 million", 2, "Between $100 and $110 million it may choose."], ["It manages $20 million and advises a registered mutual fund", 1, "An adviser to a registered investment company goes to the SEC, whatever its size."]]),
    [1, "Five clients, twelve months, and no office."],
    mc("An adviser with no place of business in a state need not register there if, in 12 months, it has had no more than", "5 clients there who are not institutions", ["10 clients there who are not institutions", "15 clients of any kind there", "35 clients there who are not institutions"], "Five, not counting institutions. With an office in the state there is no such allowance."),
    [2, "Who has the client's money, and who only decides what to buy?"],
    rows("What net worth does NASAA's model rule ask for?", ["$35,000", "$10,000", "$100,000"], [
      ["An adviser that has custody of clients' funds", 0, "Custody: $35,000."], ["An adviser with discretion over accounts but no custody", 1, "Discretion only: $10,000."]]),
    [2, "Federal covered advisers are the SEC's. What is left for the state?"],
    mc("A federal covered adviser has an office in State E. State E may require", "a notice filing, a fee and a consent to service of process", ["full state registration", "a state exam for the firm", "a higher net worth than the SEC's"], "Notice filing only. The state also keeps its power to act on fraud."),
    [2, "A contract between two people cannot be sold to a third behind one's back."],
    mc("An advisory contract may be assigned to another adviser", "only with the client's consent", ["at any time, if the fee is unchanged", "with 30 days' notice", "never"], "The contract must say so. Selling a controlling share of the firm also counts as an assignment."),
    [3, "Count only the clients who are not institutions."],
    rows("With no office in State F, must this small adviser register there?", YN, [
      ["Four individuals and nine banks there", 1, "Only the four individuals count."], ["Six individuals there", 0, "Six is over the limit of five."], ["One pension fund with $50 million, and nobody else", 1, "Institutions do not count at all."], ["Two individuals, and it rents an office there", 0, "A place of business in the state ends the allowance."]]),
    [3, "Being paid separately for the advice changes everything."],
    rows("Is the broker-dealer also an investment adviser?", YN, [
      ["It gives advice with its trades and charges only commissions", 1, "Incidental advice with no special compensation is left out."], ["It charges a yearly fee for managing portfolios", 0, "A fee for advice is special compensation."], ["It offers a wrap account: one fee for advice and trades together", 0, "Part of a wrap fee pays for advice."]])
  ]);

  drill("nfiar", "Adviser representatives", [
    [1, "Individuals at an adviser who advise, manage, sell the service, or supervise those who do."],
    rows("Is this an investment adviser representative?", YN, [
      ["An individual at an adviser who picks clients' investments", 0, "Managing accounts is the clearest case."], ["An individual who only sells the adviser's services", 0, "Soliciting for the service counts, even without giving advice."], ["A clerk who prepares quarterly reports", 1, "Clerical work is left out."], ["The advisory firm itself", 1, "A representative is an individual. The firm is the adviser."], ["A person who supervises those who give advice", 0, "Supervisors are included."]]),
    [1, "For federal covered advisers one question decides it: where is the office?"],
    mc("A representative of a <b>federal covered</b> adviser registers in a state if they", "have a place of business there", ["have more than 5 clients there", "have any client there", "manage more than $100 million there"], "For these representatives the place of business is the test. The number of clients does not matter."),
    [1, "A firm at the SEC does not take its people with it."],
    mc("An adviser is registered with the SEC. Its representatives register with", "the states", ["the SEC", "FINRA", "nobody"], "Firms may be federal. Individuals are always a state matter."),
    [2, "Who tells the Administrator depends on what kind of adviser it is."],
    rows("Who must notify the Administrator?", ["The adviser", "The representative", "Both of them"], [
      ["A representative leaves a <b>state-registered</b> adviser", 0, "State-registered adviser: the firm tells the state."], ["A representative leaves a <b>federal covered</b> adviser", 1, "The state has no direct line to the firm, so the individual reports it."]]),
    [2, "An office is wherever clients are regularly met or told they can come."],
    rows("Is it a place of business in the state?", YN, [
      ["A hotel room where the representative is advertised to meet clients every month", 0, "Held out to the public as a place to meet clients."], ["A home office where clients are regularly seen", 0, "What happens there matters, not what kind of building it is."], ["An airport where they once changed planes", 1, "Passing through is not a place of business."]]),
    [2, "Which exams open which door?"],
    mc("Someone passes the Series 63 and nothing else. They can", "not act as an adviser representative on that alone", ["act as an adviser representative in any state", "act as one in their home state", "act as one with up to 5 clients"], "The 63 is for agents. Representatives normally need the 65, or the 66 with the 7."),
    [3, "First: state or federal adviser? Then office or client count."],
    rows("With no place of business in State G, must the representative register there?", YN, [
      ["Works for a federal covered adviser, with 12 individual clients in State G", 1, "No place of business there, so no, however many clients."], ["Works for a state-registered adviser, with 9 individual clients in State G", 0, "More than five clients who are not institutions."], ["Works for a state-registered adviser, with 3 individual clients in State G", 1, "Within the allowance of five."]]),
    [3, "One person can wear two hats if both are registered."],
    tf([["One individual may be both an agent of a broker-dealer and a representative of an adviser.", true, "It is allowed if they are properly registered in each role and the conflicts are disclosed."], ["A representative may keep acting after the adviser's registration is revoked.", false, "The representative's registration works only with a registered or federal covered adviser."], ["An employee whose only work is typing the adviser's letters must register.", false, "Clerical staff are left out."]])
  ]);

  drill("nfsreg", "Registering a security", [
    [1, "Coordination goes with a federal filing. Qualification stands alone. Notice is for federal covered securities."],
    rows("How does it come to be sold lawfully in the state?", ["Coordination", "Qualification", "Notice filing"], [
      ["A new company registers an offering with the SEC and with several states at once", 0, "Alongside a federal registration: coordination."], ["A company offers stock only inside its own state, with no SEC filing", 1, "No federal filing to lean on: qualification."], ["A mutual fund wants to be sold in the state", 2, "Fund shares are federal covered, so the state gets a notice and a fee."]]),
    [1, "When a state filing rides on a federal one, they arrive together."],
    mc("Registration by <b>coordination</b> becomes effective", "when the federal registration does, if the state's conditions are met", ["when the Administrator orders it", "30 days after filing, always", "as soon as the fee is paid"], "The state filing must have been on file long enough, with no stop order pending."),
    [1, "This one waits for the Administrator."],
    mc("Registration by <b>qualification</b> becomes effective", "when the Administrator orders it", ["when the SEC's registration does", "at noon on the 30th day", "one year after filing"], "With no federal review behind it, the state decides the date itself."),
    [2, "Which of these has Congress taken away from the states?"],
    rows("Is it a federal covered security?", YN, [
      ["Common stock listed on the New York Stock Exchange", 0, "Listed on a national exchange."], ["Shares of a registered mutual fund", 0, "Issued by a registered investment company."], ["Stock of a small company sold only within one state", 1, "This is what states do register."], ["Stock listed on Nasdaq", 0, "Nasdaq is a national exchange."]]),
    [2, "A security's registration has a clock of its own."],
    mc("The registration of a security is effective for", "one year from its effective date", ["until the next December 31", "two years", "as long as the issuer exists"], "People expire on December 31. Securities get their own year, and longer while the offering goes on."),
    [2, "Not only the issuer may file."],
    mc("Who may file to register a security in a state?", "The issuer, a person selling a large holding, or a registered broker-dealer", ["Only the issuer", "Only the managing underwriter", "Only a lawyer in that state"], "Any of the three."),
    [3, "What can the state still do about a federal covered security?"],
    rows("May the state do it to a federal covered security?", YN, [
      ["Bring an action for fraud in its sale", 0, "States keep their power over fraud."], ["Require it to be registered on the merits of the offering", 1, "That is exactly what federal law took away."], ["Collect a notice filing and a fee for a mutual fund", 0, "Notice and fees are allowed for investment company shares."]]),
    [3, "The Administrator can attach strings to an offering."],
    tf([["The Administrator may require that securities issued to insiders at a low price be held in escrow.", true, "Escrow and impounding are allowed conditions."], ["The Administrator may ask for progress reports on the offering, but not more than quarterly.", true, "Quarterly is the most often."], ["Registration means the Administrator has found the security to be a good investment.", false, "Registration is never approval, and saying so is unlawful."]])
  ]);

  drill("nfex", "Exemptions", [
    [1, "Exempt issuers are ones that somebody else already watches."],
    rows("Is the security exempt from state registration?", YN, [
      ["A US Treasury note", 0, "Government issues are exempt."], ["A bond of a city in another state", 0, "Municipal issues are exempt."], ["Stock of a new software company", 1, "An ordinary private issuer has no exemption of its own."], ["A bond of the government of Canada", 0, "Canada, and foreign national governments the US recognises, are exempt."], ["A bond of a foreign city outside Canada", 1, "The exemption is for the national government, not its cities."], ["Stock issued by a bank", 0, "Banks have their own regulators."]]),
    [1, "An exemption covers the paperwork, never the honesty."],
    mc("Which rules still apply to an exempt security sold in an exempt transaction?", "The antifraud rules", ["The registration rules", "The rules on filing advertising", "None of them"], "Fraud is unlawful in any offer, sale or purchase of any security."),
    [1, "Who thought of the trade?"],
    rows("Is the transaction exempt as unsolicited?", YN, [
      ["A customer calls and asks to buy an unregistered stock nobody mentioned to them", 0, "The customer's own idea, through a broker-dealer."], ["An agent suggests the stock and the customer agrees", 1, "A suggestion is solicitation."], ["An agent emails a report on the stock and the customer orders it the next day", 1, "Sending the report was the solicitation."]]),
    [2, "Private placement under the Act: how many people may be offered, and for how long?"],
    mc("The limited offering exemption allows <b>offers</b> to no more than", "10 persons in the state in 12 months, not counting institutions", ["35 buyers in 12 months", "10 buyers in 6 months", "25 persons in any 30 days"], "It counts offers, not sales. Buyers must be thought to be investing, and no commission is paid for soliciting them."),
    [2, "Nine months and $50,000."],
    rows("Is this commercial paper exempt?", YN, [
      ["180 days, top rating, $100,000 pieces", 0, "Within 9 months, highly rated, and in pieces of $50,000 or more."], ["14 months, top rating, $100,000 pieces", 1, "Too long: 9 months, or 270 days, is the limit."], ["90 days, top rating, $5,000 pieces", 1, "The pieces are too small."]]),
    [2, "People carrying out a legal duty are not in the business of selling."],
    rows("Is the transaction exempt?", YN, [
      ["An executor sells shares from an estate", 0, "Executors, guardians, sheriffs and trustees in bankruptcy are covered."], ["A broker-dealer sells unregistered stock to a pension fund", 0, "Sales to institutions are exempt."], ["A broker-dealer sells unregistered stock to a retired couple it called", 1, "Retail, solicited, and nothing else exempts it."], ["An issuer sells a whole issue to its underwriter", 0, "Issuer to underwriter is exempt."], ["One friend sells another some shares, once", 0, "An isolated nonissuer transaction."]]),
    [3, "Who says it is exempt has to show it."],
    mc("In a dispute, the burden of proving that an exemption applies falls on", "the person who claims it", ["the Administrator", "the customer", "the court"], "Whoever relies on the exemption must prove it."),
    [3, "Preorganization certificates: ten of something, and two things that must not happen."],
    tf([["Preorganization certificates are exempt with up to 10 subscribers, no commission and no payment yet.", true, "Ten subscribers here, and money may not change hands."], ["The Administrator can take away the exemption of a US Treasury bond.", false, "Government and federal covered securities are out of reach. Transaction exemptions can be denied by order."], ["If the security is exempt, the broker-dealer's agent who sells it need not register.", false, "Exempt security, but not an exempt agent."], ["An offer to existing holders is exempt if no commission is paid for soliciting them.", true, "Existing security holders, without a commission."]])
  ]);

  drill("nfadm", "The Administrator's powers", [
    [1, "Offices investigate and order. Courts punish."],
    rows("Can the Administrator do it without a court?", YN, [
      ["Issue a cease and desist order", 0, "With or without a prior hearing."], ["Sentence someone to jail", 1, "Only a court can, after a criminal conviction."], ["Subpoena records and witnesses", 0, "Even from another state."], ["Issue an injunction", 1, "The Administrator asks a court for one."], ["Suspend an agent's registration", 0, "By order, if there is a ground and it is in the public interest."]]),
    [1, "The state has a say where the offer starts, where it lands, and where it is accepted."],
    rows("Does the Administrator of <b>State H</b> have jurisdiction?", YN, [
      ["An agent in State H calls a customer in State J", 0, "The offer started in State H."], ["An agent in State J calls a customer in State H", 0, "The offer was directed to State H and received there."], ["An agent in State J calls a customer in State K, about a company based in State H", 1, "Where the issuer is based does not matter."]]),
    [1, "Two things must both be true before a registration is taken away."],
    mc("To deny, suspend or revoke a registration, the order must be in the public interest and", "there must be a ground listed in the Act", ["a customer must have lost money", "a court must agree first", "the SEC must agree first"], "Public interest alone is not enough, and neither is a ground alone."),
    [2, "Where is the paper or the broadcast from?"],
    rows("Is an offer made in <b>State H</b>?", YN, [
      ["An advert in a newspaper published in another state that also sells in State H", 1, "A real newspaper published outside the state is not an offer inside it."], ["A television advert broadcast from another state and seen in State H", 1, "Broadcasts that start outside are left out."], ["An advert in a State H newspaper sold mostly within State H", 0, "Published in the state and read there."], ["An advert in a State H newspaper with over two-thirds of its readers outside the state", 1, "More than two-thirds of circulation outside takes it out."]]),
    [2, "First the order, then a chance to be heard, soon."],
    mc("After a summary order, a hearing requested in writing must be set within", "15 days", ["30 days", "60 days", "one year"], "Fifteen days. The order must tell the person of the right to ask."),
    [2, "Unhappy with a final order? There is a clock."],
    mc("A person may ask a court to review a final order within", "60 days", ["15 days", "30 days", "3 years"], "Sixty days, and the order normally stays in force meanwhile."),
    [3, "Punishment or housekeeping?"],
    rows("Which is it?", ["Cancellation", "Revocation"], [
      ["The Administrator cannot find the registrant any more", 0, "Cancellation is housekeeping: gone, not found, or declared incompetent."], ["The registrant's firm has closed", 0, "No longer in business: cancelled, with no fault implied."], ["The registrant lied on an application", 1, "Revocation is for misconduct."]]),
    [3, "What the office learns stays in the office. What the office says is not always law."],
    tf([["The Administrator may investigate outside the state.", true, "Inside or outside."], ["Refusing a subpoena can lead to contempt of court.", true, "The Administrator asks a court to enforce it."], ["Staff may trade on what they learn in an investigation before it is public.", false, "The Act bars using that information for personal gain."], ["The Administrator may change the Uniform Securities Act by order.", false, "Rules and orders carry the Act out. Only the legislature changes it."]])
  ]);

  drill("nfliab", "Penalties and lawsuits", [
    [1, "Three, five, five."],
    mc("The most a person can receive for one willful criminal violation of the Act is", "3 years in prison and a $5,000 fine", ["5 years in prison and a $3,000 fine", "1 year in prison and a $10,000 fine", "10 years in prison and a $1 million fine"], "Three years, $5,000, or both, for each violation."),
    [1, "The criminal clock is the long one."],
    mc("Criminal charges under the Act must be brought within", "5 years of the violation", ["2 years of discovery", "3 years of the violation", "10 years of the violation"], "Five years for criminal cases."),
    [1, "Two clocks run at once. Which stops first?"],
    mc("A customer must sue within", "3 years of the sale or 2 years of discovery, whichever is first", ["3 years of the sale or 2 years of discovery, whichever is later", "5 years of the sale", "1 year of discovery"], "Whichever comes <b>first</b>. That word is the question."),
    [2, "Put the buyer back where they started. What did they already receive?"],
    mc("A buyer who wins under the Act recovers the price paid plus interest, costs and lawyers' fees,", "less any income received on the security", ["plus three times the loss", "less the seller's commission", "plus the profit they expected to make"], "The sale is undone. Income already received is taken off."),
    [2, "Follow the clocks: sale and discovery."],
    rows("Can the customer still sue?", YN, [
      ["The sale was 4 years ago and the fraud was found last month", 1, "More than 3 years since the sale."], ["The sale was 2 years ago and the fraud was found 6 months ago", 0, "Within both limits."], ["The sale was 2 years and 9 months ago and the fraud was found 2 years and 3 months ago", 1, "More than 2 years since discovery."]]),
    [2, "An offer to undo the sale has its own deadline."],
    mc("A firm finds that it sold an unregistered security by mistake and sends a proper offer of rescission. The buyer has", "30 days to answer, and gives up the right to sue by not accepting", ["10 days to answer, and can sue anyway", "60 days to answer", "until 3 years after the sale"], "Thirty days. A buyer who turns it down or lets it pass cannot sue over that sale."),
    [3, "Who else stands behind the seller?"],
    mc("An agent sells by means of a false statement. Who can be liable to the buyer?", "The agent, the firm, and supervisors who could reasonably have known", ["Only the agent", "Only the firm", "Only whoever wrote the statement"], "Control persons and those who materially helped share liability unless they show they could not have known."),
    [3, "Willful is the key to criminal cases. Some rights cannot be signed away."],
    tf([["A customer can sign away the right to sue under the Act.", false, "Any such waiver is void."], ["Someone who proves they did not know of the rule cannot be imprisoned for breaking it.", true, "They can still be fined."], ["The Administrator can bring the criminal case without a prosecutor.", false, "Evidence goes to the attorney general or district attorney."], ["A buyer's right to sue ends when the seller dies.", false, "The claim survives the death of either side."]])
  ]);

  drill("nfdisc", "What you may tell a customer", [
    [1, "Registered is a fact. Approved is a lie."],
    rows("May an agent say it?", YN, [
      ["“I am registered as an agent in this state.”", 0, "True, and it claims no approval."], ["“The Administrator has approved me.”", 1, "Registration is never approval."], ["“The SEC checked this offering, so it is sound.”", 1, "The SEC does not pass on the merits."], ["“This fund is registered with the SEC, which does not mean it is recommended by it.”", 0, "Accurate, with the right caution."]]),
    [1, "SIPC steps in when a firm fails, not when a price falls."],
    rows("Does SIPC cover it?", YN, [
      ["The broker-dealer fails and customers' shares are missing", 0, "That is what it is for."], ["A stock falls 60%", 1, "Market losses are never covered."], ["Cash left at a failed broker-dealer, $100,000 of it", 0, "Cash is covered up to $250,000 of the total."]]),
    [1, "The total, and how much of it may be cash."],
    mc("SIPC protects each separate customer up to", "$500,000, of which $250,000 may be cash", ["$250,000, of which $100,000 may be cash", "$500,000 in cash alone", "$1 million in securities"], "$500,000 in all, with cash counting for no more than $250,000."),
    [2, "Would it change a reasonable investor's mind?"],
    rows("Must it be disclosed?", YN, [
      ["The issuer is being sued for more than it is worth", 0, "Material: it would matter to a reasonable investor."], ["The fund charges a fee if sold within 5 years", 0, "Costs are material."], ["The chief executive's favourite colour", 1, "Not material. The duty is material facts, not every fact."], ["The broker-dealer is owned by the issuer", 0, "Control of or by the issuer must be disclosed before the trade."]]),
    [2, "Who carries the risk of the guarantee, and what does it cover?"],
    rows("Is the statement allowed?", YN, [
      ["“I will make up any loss on this stock.”", 1, "Nobody may guarantee a customer against loss."], ["“A parent company guarantees the interest on this bond.”", 0, "Allowed if it is true: a third party guarantees interest."], ["“You will earn at least 8% a year.”", 1, "A promise of performance."], ["“The Treasury backs this note's principal and interest.”", 0, "True for a US Treasury note."]]),
    [2, "A prospectus is handed over as it is."],
    mc("An agent highlights the best paragraph in a prospectus before giving it to a customer. This is", "not allowed", ["allowed if the paragraph is accurate", "allowed with a principal's initials", "allowed for a preliminary prospectus only"], "No marking, highlighting or summarising on the document itself."),
    [3, "The next price step is close. Say so."],
    mc("A customer is about to buy $24,000 of a fund whose sales charge drops at $25,000. The agent must", "tell them about the lower charge at $25,000", ["say nothing unless asked", "complete the order and tell them later", "split the order in two"], "Staying silent to keep the higher charge is a breakpoint sale, and it is prohibited."),
    [3, "Where it is sold does not change what it is."],
    tf([["A mutual fund bought at a bank is insured by the FDIC.", false, "It is not a deposit, may lose value, and that must be said."], ["A fund with a deferred sales charge can be called no-load.", false, "No-load means no front-end or deferred charge, and only a small 12b-1 fee."], ["Leaving out a material fact can be fraud even if everything said was true.", true, "An omission that misleads is treated like a false statement."], ["Past performance may be shown if it is accurate and not presented as a promise.", true, "Accurate, balanced and with a caution."]])
  ]);

  drill("nfacct", "Accounts and agreements", [
    [1, "Which decisions did the customer leave to the agent? Time and price are free."],
    rows("Does the agent need written discretionary authority first?", YN, [
      ["“Buy 100 shares of XYZ whenever you think the price is right today.”", 1, "Only time and price are left open."], ["“Buy 100 shares of a good technology stock.”", 0, "The agent chooses the security."], ["“Sell some of my XYZ.”", 0, "The agent chooses the amount."], ["“Put $10,000 to work however you like.”", 0, "Everything is left to the agent."]]),
    [1, "The booklet comes early. The signature may follow."],
    mc("The options disclosure document must reach the customer", "at or before the account is approved for options", ["within 15 days after approval", "with the first confirmation", "only if they plan to sell options"], "The document first. The signed agreement may follow within 15 days of approval."),
    [1, "Half the price."],
    mc("Under Regulation T, a customer buying $20,000 of stock on margin must deposit", "$10,000", ["$5,000", "$2,000", "$20,000"], "Regulation T sets the initial deposit at 50%."),
    [2, "Of the three margin papers, one is a choice."],
    rows("Must the customer sign it to trade on margin?", YN, [
      ["The credit agreement", 0, "It sets the terms of the loan."], ["The hypothecation agreement", 0, "It lets the firm pledge the shares for the loan."], ["The loan consent", 1, "Lending the customer's shares to others is optional."]]),
    [2, "A customer may keep secrets, but you cannot recommend in the dark."],
    mc("A new customer will not give any financial information. The agent", "may open the account, but should not make recommendations without a reasonable basis", ["must refuse the account", "may recommend anything, since the customer refused", "may recommend only mutual funds"], "Suitability and best interest need facts. Orders the customer thinks of can be taken."),
    [2, "Fifteen days pass and no signature arrives."],
    mc("An options customer has not returned the signed options agreement 15 days after approval. They may", "only close positions they have", ["trade as before for 30 days", "buy but not sell options", "not trade anything at all"], "No new positions until it is signed."),
    [3, "Who said so, and is it in writing?"],
    rows("May the agent accept the order?", YN, [
      ["A wife calls to sell shares from her husband's own account, with no paper on file", 1, "Marriage gives no authority over the account."], ["A person with written trading authority on file calls to sell", 0, "Written authorisation is what is needed."], ["A customer's lawyer calls to sell, with nothing on file", 1, "Being a lawyer is not authority either."]]),
    [3, "What does the firm do first when it learns a customer has died?"],
    mc("A firm learns that the owner of an individual account has died. It should first", "cancel open orders and freeze the account until the legal papers arrive", ["sell everything and hold cash", "carry on under the last instructions", "send the assets to the spouse"], "The estate's representative takes over once authority is shown. Written trading authority ends at death."),
    [3, "Margin costs more than interest."],
    tf([["A firm may sell margined shares without calling the customer first.", true, "The risk disclosure says exactly this."], ["A customer can lose more than they deposited on margin.", true, "The loan is still owed."], ["Written discretion is needed before the first discretionary trade, not after it.", true, "Prior written authority."], ["A customer always has the right to extra time to meet a margin call.", false, "The firm may give more time, but need not."]])
  ]);

  drill("nfcomm", "Letters, adverts and social media", [
    [1, "Twenty-five people, thirty days."],
    rows("What is it, under FINRA's rule?", ["Correspondence", "Retail communication", "Institutional communication"], [
      ["The same email to 12 retail customers this month", 0, "25 or fewer retail investors within 30 days."], ["The same letter to 300 retail customers", 1, "More than 25 retail investors within 30 days."], ["A report sent only to banks and insurers", 2, "Only institutions."], ["A public post on the firm's page", 1, "Open to everyone."]]),
    [1, "Before or after it goes out?"],
    mc("A retail communication must be approved by a registered principal", "before it is first used", ["within 10 days of use", "only if it names a security", "only after a complaint"], "Approval comes first. Correspondence is supervised, but need not be approved one by one."),
    [1, "Business is business, on any app."],
    mc("An agent texts customers about trades from a personal phone app the firm cannot see. This is", "a violation, since the firm must keep and supervise business messages", ["fine if the customer prefers it", "fine if no recommendation is made", "fine if the agent keeps screenshots"], "Business messages must go through channels the firm captures."),
    [2, "Anyone's written grumble counts."],
    rows("Must the agent pass it to a supervisor as a complaint?", YN, [
      ["An email saying “You bought that without asking me”", 0, "Email is writing."], ["A letter asking for a new cheque book", 1, "A service request, not a grievance."], ["A direct message saying “You lied about the fees”", 0, "The channel does not matter."]]),
    [2, "Adoption or entanglement: did you make it yours?"],
    mc("A client posts praise on an agent's business page, and the agent likes and shares it. The firm should treat the post as", "its own communication, since it has been adopted", ["the client's alone", "private correspondence", "not a communication at all"], "Endorsing or sharing makes it the firm's, with every rule that brings."),
    [2, "A website can be seen everywhere. What keeps it from being business everywhere?"],
    mc("A firm's website is open to all states. It is not doing business in a state where it is unregistered if the site", "says where it is registered and it follows up only with people it may serve", ["has a disclaimer of all liability", "is hosted in another state", "gives personal advice only by email"], "A clear legend, a barrier to dealing with others, and no personal advice or trades."),
    [3, "Three years for brokers."],
    mc("How long must a broker-dealer keep copies of its adverts and emails?", "3 years, the first 2 easily accessible", ["1 year", "5 years, the first 2 in the office", "Until the customer leaves"], "Three for broker-dealers. The five-year answer is the adviser's."),
    [3, "What does a disclaimer really do?"],
    tf([["A line saying “not responsible for errors” cures a misleading advert.", false, "No disclaimer cures a misleading statement."], ["The Administrator may ask to see sales literature for a security that must be registered in the state.", true, "Filing can be required, except for exempt and federal covered securities."], ["A post that stays up unchanged, such as a profile, is treated like an advert.", true, "Static content needs approval before use. Live chat is supervised afterwards."], ["A stock's risks may be left out of an advert if the prospectus covers them.", false, "Each communication has to be fair and balanced by itself."]])
  ]);

  drill("nfcomp", "Pay, prices and best interest", [
    [1, "Is the firm the middleman or the other side of the trade?"],
    rows("What does the firm earn?", ["A commission", "A markup"], [
      ["It finds a seller for the customer's order and acts as agent", 0, "Agent or broker: commission."], ["It sells the customer shares from its own inventory", 1, "Principal or dealer: markup."], ["It passes the order to an exchange", 0, "Acting as agent."]]),
    [1, "Never twice for the same trade."],
    mc("May a firm charge both a markup and a commission on one trade?", "No", ["Yes, if both are disclosed", "Yes, if together under 5%", "Yes, for bonds"], "It is either agent or principal on a trade, never both."),
    [1, "Whose interest comes first?"],
    mc("Under Regulation Best Interest, a firm recommending to a retail customer must", "act in the customer's best interest and not put its own ahead", ["recommend the cheapest product always", "act as a fiduciary on every account for life", "get the Administrator's consent"], "Cost matters but is not the only factor. The duty applies when a recommendation is made."),
    [2, "A guide, not a line in the sand."],
    tf([["A 4% markup can still be unfair.", true, "FINRA's 5% policy is a guide. Size, price, type of security and service all count."], ["A markup of 6% is always a violation.", false, "It may be justified for a small or hard trade, and must be fair."], ["Higher than normal charges must be told to the customer before the trade.", true, "Undisclosed extra charges are an unethical practice."]]),
    [2, "Soft dollars pay for thinking, not for living."],
    rows("May an adviser buy it with client commissions under the safe harbor?", YN, [
      ["Research reports", 0, "Research helps the investment decision."], ["Office rent", 1, "Overhead is the adviser's own cost."], ["Travel to a conference", 1, "Travel, hotels and meals are out."], ["Software that analyses securities", 0, "Research, if that is what it is used for."], ["Office furniture", 1, "Overhead is the adviser's own cost."]]),
    [2, "Four duties: tell, take care, deal with conflicts, and have a system."],
    mc("Which is <b>not</b> one of the four parts of Regulation Best Interest?", "Guarantee", ["Disclosure", "Care", "Conflict of interest"], "The four are disclosure, care, conflict of interest and compliance."),
    [3, "How much trading does this customer do?"],
    rows("Which account fits better?", ["Commission account", "Wrap fee account"], [
      ["A customer who buys and holds, with two trades a year", 0, "A yearly fee for trades they never make is not in their interest."], ["A customer who wants ongoing advice and trades often", 1, "One fee covers the advice and the trades."]]),
    [3, "What the customer agreed to in small print."],
    mc("An adviser's contract says the client gives up all right to sue. The clause is", "void and misleading", ["valid if signed", "valid if the fee is lower", "valid for institutions only"], "Rights under the Act cannot be waived, and a clause that says so misleads the client."),
    [3, "What the firm holds and what it quotes."],
    tf([["A firm must be ready to trade at a price it quotes as firm.", true, "Backing away from a firm quote is unethical."], ["Agents may set their own commission above the firm's schedule if the customer agrees by phone.", false, "Charges follow the firm's schedule, are fair, and are disclosed."], ["A sales contest can be a conflict of interest.", true, "Contests tied to specific securities in a limited time must be eliminated under Regulation Best Interest."]])
  ]);

  drill("nfcust", "Customers' money", [
    [1, "Is lending money what this customer does for a living?"],
    rows("May the agent borrow from this customer?", YN, [
      ["A customer who is a bank, on its usual terms", 0, "Lending is the bank's business."], ["A wealthy retired customer who offers", 1, "Borrowing from an ordinary customer is prohibited."], ["A customer who is a good friend, with a signed note", 1, "Friendship and paper do not change the rule."]]),
    [1, "Two signatures before an agent shares in an account."],
    mc("A broker-dealer's agent may share in the profits and losses of a customer's account only with", "written consent of both the customer and the firm", ["the customer's spoken consent", "the Administrator's consent", "nobody's: it is never allowed"], "Both, in writing. FINRA adds that the share must match what the agent put in, except for close family."),
    [1, "Customers' property has its own place."],
    mc("Mixing customers' securities with the firm's own is called", "commingling, and it is prohibited", ["segregation, and it is required", "hypothecation, and it is allowed", "cross trading, and it needs consent"], "Customers' fully paid securities are kept separate."),
    [2, "Can the adviser get at the money?"],
    rows("Does the adviser have custody?", YN, [
      ["It holds clients' share certificates in its safe", 0, "Holding them is custody."], ["It has power to withdraw cash from clients' accounts", 0, "The power to take funds is custody."], ["It only chooses trades. A separate bank holds everything", 1, "Discretion to trade is not custody."]]),
    [2, "Adviser with custody: who else must know, and who checks?"],
    mc("An adviser that takes custody of clients' funds must, among other things,", "notify the Administrator and use a qualified custodian", ["keep the funds in its own operating account", "register as a broker-dealer", "get a new contract every quarter"], "Clients also get statements at least quarterly, and an independent accountant makes a surprise check each year."),
    [2, "The customer asks for what is theirs."],
    mc("A customer asks for the free cash in their account. The firm", "must pay it promptly", ["may wait until the next statement", "may ask for a reason first", "may offer a new investment and wait for an answer"], "Unreasonable delay in paying free credit balances is the first item on NASAA's list."),
    [3, "Agent or adviser: the sharing rule differs."],
    tf([["An investment adviser may share in the losses of a client's account with the client's consent.", false, "The written consent route is for a broker-dealer's agents, not for advisers."], ["An agent may hold a customer's signed blank stock power as a favour.", false, "An agent may not act as custodian for a customer."], ["A firm may pledge a customer's margin shares with written consent.", true, "That is the hypothecation agreement."]]),
    [3, "It arrived by accident. The clock is short."],
    mc("An adviser without custody receives a client's stock certificate in the post by mistake. It avoids having custody by", "returning it to the sender within 3 business days", ["keeping it in the safe until the next meeting", "selling it and sending the cash", "returning it within 30 days"], "Return it promptly, within three business days, and keep a record.")
  ]);

  drill("nftrade", "Prohibited trading", [
    [1, "Name the trick."],
    rows("What is it?", ["Churning", "Front-running", "Matched orders", "Insider trading"], [
      ["Trading an account far more than suits the customer, to earn commissions", 0, "Excessive in size or frequency for that customer."], ["Buying for yourself just before a customer's large order", 1, "Trading ahead of an order you know about."], ["Two people arrange to buy and sell the same stock to each other to make it look busy", 2, "False activity by arrangement."], ["Buying on news of a merger that is not public", 3, "Material and nonpublic."]]),
    [1, "Two words must both fit: material and nonpublic."],
    rows("Would trading on it be insider trading?", YN, [
      ["Earnings in this morning's newspaper", 1, "It is public."], ["A director's word that the company will be bought next week", 0, "Material, and not public."], ["The office moving to another floor, heard from an employee", 1, "Not material."], ["Unannounced results overheard from an executive", 0, "Overhearing it does not make it public."]]),
    [1, "Profit is not a defence."],
    mc("An agent makes a trade without asking, and the customer gains $2,000. The trade is", "a violation all the same", ["fine, since the customer gained", "fine if the agent tells them the same day", "fine if the commission is returned"], "Unauthorized is unauthorized. The result does not matter."),
    [2, "Hand it up, keep it quiet, do not trade."],
    mc("An agent is given inside information by a customer. The agent should", "tell a supervisor or compliance, and not trade or pass it on", ["tell other customers so that all are equal", "wait a day and then trade", "publish it"], "Report it inside the firm. Passing it on makes the agent a tipper."),
    [2, "Both ends of the whisper."],
    mc("A director tells a friend about a merger. The friend buys and the director does not. Who may be liable?", "Both", ["Only the friend", "Only the director", "Neither, since the director did not trade"], "Tipper and tippee are both liable."),
    [2, "Name the trick."],
    rows("What is it?", ["Spoofing", "Marking the close", "Wash trade"], [
      ["Entering large orders you mean to cancel, to move the price", 0, "Orders never meant to be filled."], ["Buying in the last minute to lift the day's final price", 1, "Aimed at the closing price."], ["Selling and buying the same shares yourself, so that ownership never changes", 2, "Activity with no change of owner."]]),
    [3, "Look at the customer, not only at the number of trades."],
    rows("Is it likely to be churning?", YN, [
      ["Forty trades in a month in a retired person's income account, all suggested by the agent", 0, "Frequent, agent-driven and out of line with the customer's aims."], ["Forty trades in a month that an experienced day trader thought of", 1, "The customer controls the account and wants this."], ["Selling one variable annuity to buy another like it every year", 0, "Repeated switching that earns new charges."]]),
    [3, "Some things that sound bad are allowed."],
    tf([["Buying in one market and selling in another at once to earn the difference is manipulation.", false, "That is arbitrage, and it is lawful."], ["Spreading a rumour you know to be false to move a stock is unlawful.", true, "Manipulation by deceit."], ["A trade that suits one customer suits every customer of the same age.", false, "Suitability is judged person by person."], ["Insider traders can owe up to three times the profit made or loss avoided.", true, "The federal civil penalty goes up to treble."]])
  ]);

  drill("nfconf", "Conflicts and outside business", [
    [1, "Is the firm's name on the trade?"],
    mc("An agent sells customers shares of a friend's company without telling the firm. This is", "selling away", ["front-running", "an exempt transaction", "a cross trade"], "Business off the firm's books, unless the firm agreed in writing beforehand."),
    [1, "Before or after? Spoken or written?"],
    mc("An agent may take part in a private securities transaction outside the firm", "with written permission from the firm first", ["if they tell the firm within 30 days", "if no commission is paid", "if the customer signs a waiver"], "NASAA's list asks for written authorisation before the trade."),
    [1, "Age, or needing protection by law."],
    mc("Under NASAA's model act, an “eligible adult” includes anyone aged", "65 or older", ["55 or older", "60 or older", "70 or older"], "65 or older, or anyone covered by the state's adult protective services law."),
    [2, "Hold the payment out, not the customer's trades. For how long?"],
    mc("Under NASAA's model act, a firm that reasonably suspects exploitation may first delay a disbursement for up to", "15 business days", ["2 business days", "60 business days", "one year"], "Fifteen business days. If an agency asks, it can run to 25 in all."),
    [2, "Who can help, and who might be the problem?"],
    rows("Should the firm notify them of suspected exploitation?", YN, [
      ["Adult Protective Services and the state securities regulator", 0, "The model act says to tell both promptly."], ["The nephew suspected of taking the money, who is the customer's named contact", 1, "Never someone suspected of taking part."], ["A trusted contact the customer named, who is not suspected", 0, "The model act allows it, as long as they are not suspected."]]),
    [2, "Tell them before they decide."],
    mc("A broker-dealer controls the issuer of a stock it recommends. It must tell the customer", "before the trade, with written disclosure no later than completion", ["only if asked", "in the next annual report", "within 30 days of the trade"], "Spoken first is acceptable. Written must follow by completion."),
    [3, "An adviser on the other side of the trade."],
    mc("An adviser wants to sell a client a bond from its own account. It must", "disclose in writing that it is acting as principal and get consent before completion", ["get consent once a year for all such trades", "only charge a normal markup", "do nothing extra if the price is fair"], "Each principal trade needs its own written disclosure and consent."),
    [3, "Which needs the firm to know?"],
    rows("Must the agent tell the firm in writing first?", YN, [
      ["A paid weekend job at a tax office", 0, "Outside business activity needs prior written notice."], ["Unpaid coaching of a children's team", 1, "Not a business activity."], ["Opening a brokerage account at a rival firm", 0, "Prior written consent is needed."], ["Selling a private note to a customer for a fee", 0, "A private securities transaction, for which the firm must also approve."]]),
    [3, "Letters after a name are a claim."],
    tf([["An agent may use a made-up title such as “certified senior specialist”.", false, "Titles must be real, earned and not misleading, above all with older customers."], ["A person may call themselves an adviser without being registered as one, if customers understand.", false, "NASAA's 2025 list names using “adviser” or “advisor” without the licence."], ["Good-faith reports of exploitation under the model act protect the reporter from being sued for them.", true, "The model act gives immunity for good faith and reasonable care."]])
  ]);
  return D;
})();
if (typeof module !== "undefined") module.exports = { NF_SECTIONS: NF_SECTIONS, NF_DRILLS: NF_DRILLS };
