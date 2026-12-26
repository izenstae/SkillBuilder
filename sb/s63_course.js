/* ============================================================
   SERIES 63, THE COURSE: lessons, path, cards and glossary
   State securities law, from what a security is to what gets an
   agent barred. Evan's main material is a bought prep course, so
   these lessons are short and written only from public sources:
   the Uniform Securities Act, NASAA's outline and model rules, and
   the SEC and FINRA rules they name. No prep company's text goes
   in here: the repository is public. The drills are in
   s63_drills.js, the exam plan in s63.js, its page in ui/46_s63.js.
   ============================================================ */
(function () {
  var L = {};
  function p(x) { return { t: "p", x: x }; }
  function rule(x, note) { return { t: "rule", x: x, note: note }; }
  function key(x) { return { t: "key", x: x }; }
  function warn(x) { return { t: "warn", x: x }; }
  function tbl(head, rows) { return { t: "tbl", head: head, rows: rows }; }
  function ex(title, facts, steps, punch) { return { t: "ex", title: title, facts: facts, steps: steps, punch: punch }; }
  function how(mode, steps, tip) { return { t: "how", drill: NF_DRILLS[mode].name, ask: "Pick the answer.", steps: steps, tip: tip }; }
  function lesson(id, mode, title, sub, gist, blocks) { L[id] = { id: id, mode: mode, pass: 8, of: 10, title: title, sub: sub, gist: gist, blocks: blocks }; }

  /* ---- stage 0: the words ---- */
  lesson("nf_sec", "nfsec", "What is a security?", "Money, others' work, hoped-for profit", "Everything in the Act hangs on this word. If it is not a security, the Act has nothing to say.", [
    p("Each state has its own securities law, called a blue sky law. Most follow a model, the Uniform Securities Act, and the exam tests the model. The official who runs it in a state is the <b>Administrator</b>."),
    p("Stocks, bonds, options, fund shares and limited partnerships are all securities. For anything unusual, use the Howey test: an investment of money, in a common enterprise, with an expectation of profit, from the efforts of others."),
    tbl(["A security", "Not a security"], [["Variable annuity, variable life", "Fixed annuity, whole life, term life"], ["Option on a stock", "Commodity futures contract"], ["Condominium with a rental pool", "A home to live in"], ["Limited partnership interest", "Gold, currency, collectibles"]]),
    p("The <b>issuer</b> is whoever issues or proposes to issue a security. If the money goes to the issuer, it is an issuer transaction. If it goes to another holder, even a founder selling their own shares, it is a nonissuer transaction."),
    warn("A gift of assessable stock counts as an offer and a sale. So does a bonus security handed over with a purchase. A stock dividend and a good-faith pledge do not."),
    key("Howey: money, common enterprise, expected profit, efforts of others. Variable is a security, fixed is not. A person can be a company or a government, but not a minor, the dead, or someone declared incompetent."),
    how("nfsec", ["Is the outcome fixed by a promise, or does it ride on an investment?", "Who does the work that makes the profit?", "Who receives the money?"], "The words “fixed” and “variable” settle most insurance questions at once.")
  ]);

  /* ---- stage 1: who registers ---- */
  lesson("nf_bd", "nfbd", "Broker-dealers", "The firm", "A broker-dealer is a firm in the business of trading securities, for others or for itself.", [
    p("Four groups are left out of the definition: agents, issuers, banks and similar institutions, and firms with <b>no place of business in the state</b> that deal there only with issuers, other broker-dealers and institutions such as funds, insurers and pension plans."),
    p("The same firm may also serve an existing customer who is in the state for a short visit. If the customer moves there for good, the firm has to register."),
    ex("Does the firm register?", [["Office in the state", "none"], ["Customers there", "two banks, one retired teacher"]], ["No office, so the exception is possible.", "The banks are institutions and do not count.", "The teacher is a retail resident."], "One retail resident is enough. The firm registers."),
    p("A firm registers on Form BD. It must have written supervisory procedures and actually follow them. A state may not ask for more capital, custody, margin or record-keeping than the SEC does."),
    warn("There is no small number of free retail customers for a broker-dealer. The limit of five belongs to investment advisers."),
    key("Office in the state: always register. No office: only issuers, broker-dealers and institutions are free, plus existing customers who are travelling."),
    how("nfbd", ["Is it a firm in the business of trading?", "Does it have an office in the state?", "Is there one retail resident among the customers?"], "Forms: BD for the firm, U4 for a person joining, U5 for a person leaving, ADV for an adviser.")
  ]);
  lesson("nf_ag", "nfag", "Agents: who must register", "The individual", "An agent is an individual who represents a broker-dealer or an issuer in buying or selling securities. This is you.", [
    p("Anyone who takes orders or solicits trades for a broker-dealer is an agent, whatever their job title. Purely clerical staff are not. An agent has to be registered in the state, and so does the firm."),
    p("For someone at a <b>broker-dealer</b>, the kind of security makes no difference: selling Treasury bonds still takes registration. The exceptions are for people who represent the <b>issuer</b>."),
    tbl(["Works for an issuer and sells", "Agent?"], [["Government, bank or short-term commercial paper issues", "No"], ["Any issue, in an exempt transaction", "No"], ["To the company's own employees, without commission", "No"], ["To the public, for a commission", "Yes"]]),
    p("Registration works only while the agent is with a registered firm. Between jobs it is not in effect. An agent may represent one firm at a time, unless the firms are affiliated or the Administrator allows it."),
    warn("An exempt security does not make an exempt agent. This is one of the most tested traps."),
    key("Broker-dealer's representative who takes or solicits orders: agent, always. Issuer's own staff: out if the issue or the transaction is exempt, or if selling to employees without commission. Clerical: out."),
    how("nfag", ["Do they take or solicit orders?", "Who do they represent, a broker-dealer or the issuer?", "If the issuer, is there a commission, and is the issue exempt?"], "Read for the word “commission”. It often decides the question.")
  ]);
  lesson("nf_ag2", "nfag2", "Agents: after registration", "U4, U5 and changing firms", "Registration comes with a form that has to stay true, and rules about who may be paid.", [
    p("Form U4 holds your home addresses, jobs, criminal charges, customer complaints, bankruptcies, judgments and liens. Update it within 30 days when something changes, or 10 days for an event that disqualifies you by law. The firm files Form U5 within 30 days of your leaving."),
    p("When an agent changes broker-dealers, all three must notify the Administrator promptly: the agent, the old firm and the new one."),
    rule("denial looks back 10 years:\nany felony\nany misdemeanor about securities or the securities business", "Lack of experience alone is not a ground if training or knowledge makes the person qualified."),
    p("Commissions may be split only with agents registered at the same firm or at one under common control. Never with an unregistered person, however useful the introduction. Before opening an account at another brokerage, get your employer's written consent and tell the other firm where you work."),
    warn("Withdrawing does not end an investigation. The Administrator can act for a year after a withdrawal takes effect."),
    key("U4 changes: 30 days, 10 if disqualifying. U5: 30 days. Leaving a broker-dealer: all three tell the state. Convictions: 10 years, any felony, securities misdemeanors only."),
    how("nfag2", ["Is it money, crime or a complaint? Then it belongs on the U4.", "For a conviction, ask felony or misdemeanor, and how long ago.", "For sharing pay, ask if both are registered with the same or an affiliated firm."], "")
  ]);
  lesson("nf_ia", "nfia", "Investment advisers", "Advice, as a business, for pay", "An adviser is paid for advice about securities. Large ones belong to the SEC and small ones to the states.", [
    p("All three parts must be there: advice about securities, as a business, for compensation. Left out are banks, general newspapers, broker-dealers whose advice is incidental and carries no special charge, and lawyers, accountants, teachers and engineers whose advice is incidental to their work."),
    tbl(["Assets under management", "Registers with"], [["Under $100 million", "The state"], ["$100 to $110 million", "Its choice"], ["$110 million and over", "The SEC"], ["Any size, advising a registered fund", "The SEC"]]),
    p("An adviser registered with the SEC is <b>federal covered</b>. States may ask it only for a notice filing, a fee and a consent to service of process. They keep their power over fraud."),
    p("A smaller adviser with no place of business in a state does not register there if it had no more than five clients there in twelve months. Institutions are not counted."),
    rule("net worth, NASAA's model rule:\ncustody of client funds: $35,000\ndiscretion only: $10,000", "Falling below it means telling the Administrator by the end of the next business day."),
    warn("A wrap fee pays for advice as well as trades, so a broker-dealer that offers one is acting as an adviser."),
    key("Advice + business + pay. $100 and $110 million. Five clients in twelve months, not counting institutions, and only without an office. Contracts cannot be assigned without the client's consent."),
    how("nfia", ["Is there special pay for the advice?", "How much does it manage?", "Office in the state? If not, count only the clients who are not institutions."], "")
  ]);
  lesson("nf_iar", "nfiar", "Adviser representatives", "Individuals always belong to the state", "The people at an adviser register with states, even when their firm is registered with the SEC.", [
    p("A representative is an individual who gives advice, manages accounts, sells the adviser's services, or supervises people who do. Clerical staff are left out."),
    p("Which state? For a <b>federal covered</b> adviser's representative the only question is whether they have a place of business there. For a <b>state-registered</b> adviser's representative, the five-client allowance applies when there is no place of business."),
    tbl(["When a representative leaves", "Who tells the state"], [["State-registered adviser", "The adviser"], ["Federal covered adviser", "The representative"], ["Broker-dealer's agent, to compare", "Agent, old firm and new firm"]]),
    warn("A place of business is anywhere clients are regularly met, or are told they can be. A hotel room can be one."),
    key("Firms may be federal, individuals never are. Federal covered: place of business decides. State-registered leaving: the firm reports. Federal covered leaving: the individual reports."),
    how("nfiar", ["Is the adviser state-registered or federal covered?", "Is there a place of business in this state?", "Only then count clients."], "Many questions change one word, from “state-registered” to “federal covered”. Look for it first.")
  ]);
  lesson("nf_proc", "nfproc", "Registering and keeping records", "Thirty days, one December, three years", "The steps and deadlines are the same for firms and individuals, so one set of numbers covers most of it.", [
    p("An application goes in with a fee and a <b>consent to service of process</b>, which lets the Administrator receive legal papers for you. The consent is filed once and never renewed."),
    rule("effective: noon, 30th day after filing\nexpires: December 31, every year\nwithdrawal: 30 days, then 1 more year of reach\nrecords: broker-dealer 3 years, adviser 5 years", "For both kinds of records, the first two years are kept close at hand."),
    p("If something on file becomes materially wrong, correct it promptly rather than at renewal. A firm that changes its legal form files again but pays no fee for the rest of the year."),
    p("The Administrator may inspect a registered firm's records at any reasonable time, inside or outside the state, without a subpoena."),
    warn("Passing the exam does not register you. Neither does filing. You may not solicit until registration is effective."),
    key("30 days in, December 31 out, 30 days to withdraw. Three years of records for broker-dealers, five for advisers."),
    how("nfproc", ["Is it a person or firm, or a security? People expire on December 31, a security after one year.", "Broker-dealer or adviser? Three years or five.", "Something wrong on file? Promptly."], "")
  ]);

  /* ---- stage 2: securities ---- */
  lesson("nf_sreg", "nfsreg", "Registering a security", "Coordination, qualification, notice", "A security sold in a state must be registered there, or be exempt, or be federal covered. One of the three, always.", [
    p("<b>Coordination</b> goes with a federal registration and becomes effective when the federal one does. <b>Qualification</b> stands alone, usually for an offering inside one state, and becomes effective when the Administrator says so."),
    p("<b>Federal covered</b> securities are out of the state's hands: those listed on a national exchange, and shares of registered funds. The state may take a notice filing and a fee for funds, and can always act on fraud."),
    tbl(["", "Coordination", "Qualification"], [["Goes with an SEC filing", "Yes", "No"], ["Effective", "With the SEC's", "When ordered"], ["Lasts", "One year", "One year"]]),
    p("The issuer, a large holder who is selling, or a registered broker-dealer may file. The Administrator can ask for escrow of cheap insider shares and for progress reports, no more often than quarterly."),
    warn("Registration never means approval. Saying that a regulator approved a security is itself a violation."),
    key("Also filed with the SEC: coordination. One state only: qualification. Exchange-listed or fund: federal covered. A security's registration lasts one year from its own date."),
    how("nfsreg", ["Is it listed on an exchange or a registered fund? Federal covered.", "Is there an SEC filing beside it? Coordination.", "Neither? Qualification."], "")
  ]);
  lesson("nf_ex", "nfex", "Exemptions", "The security, or the transaction", "Some securities never need registering. Some sales do not need it whatever is sold.", [
    p("Exempt <b>securities</b> come from issuers somebody else already watches: the US and its states and cities, Canada, foreign national governments the US recognises, banks, insurers, utilities and nonprofits. So does top-rated commercial paper of nine months or less in pieces of $50,000 or more."),
    p("Exempt <b>transactions</b> depend on how the sale happens."),
    tbl(["Exempt transaction", "The point"], [["Unsolicited order", "The customer's own idea, through a broker-dealer"], ["Institutions", "Banks, insurers, funds, pension plans"], ["Isolated nonissuer sale", "Once in a while, between holders"], ["Fiduciaries", "Executors, sheriffs, trustees in bankruptcy"], ["Limited offering", "Offers to 10 people or fewer in 12 months"], ["Existing holders", "No commission for soliciting them"]]),
    warn("The limited offering counts <b>offers</b>, not buyers. States set their own number, but the exam's model says 10. Institutions are not counted."),
    p("The person claiming an exemption has to prove it. The Administrator can deny most transaction exemptions by order, but cannot touch a government security's."),
    key("Exempt from registration is never exempt from the antifraud rules. Limited offering: 10 offers, 12 months, no commission for soliciting retail buyers. Commercial paper: 9 months, $50,000, top ratings."),
    how("nfex", ["Look at the issuer first. Government or bank? Exempt.", "Then at the sale. Whose idea, and who is buying?", "If the question says fraud, no exemption helps."], "")
  ]);

  /* ---- stage 3: the Administrator ---- */
  lesson("nf_adm", "nfadm", "The Administrator's powers", "Orders yes, prison no", "The Administrator can investigate, order and suspend. Anything stronger takes a court.", [
    p("The Administrator has jurisdiction if an offer <b>starts</b> in the state, is <b>directed</b> to it, or is <b>accepted</b> there. Newspapers and broadcasts from outside the state do not count, and neither does a local paper with more than two-thirds of its readers elsewhere."),
    tbl(["The Administrator can", "Only a court can"], [["Investigate, in or out of state", "Issue an injunction"], ["Subpoena people and records", "Punish for contempt"], ["Issue a cease and desist order", "Send someone to prison"], ["Deny, suspend or revoke", "Order money back in a lawsuit"], ["Make rules under the Act", ""]]),
    p("To take away a registration there must be a ground in the Act <b>and</b> the order must be in the public interest. An order can come before a hearing, but if the person asks in writing the hearing must be set within 15 days. A final order can be taken to court within 60 days."),
    warn("Cancellation is not a punishment. It is for someone who has closed, died, disappeared or been declared incompetent."),
    key("Jurisdiction: from, to, or accepted in the state. Two tests to revoke: a ground and the public interest. Hearing within 15 days, appeal within 60."),
    how("nfadm", ["Where did the offer start, and where did it land?", "Is it an order, or a punishment that needs a judge?", "Watch for the two-part test."], "")
  ]);
  lesson("nf_liab", "nfliab", "Penalties and lawsuits", "Three, five, five, and three or two", "A handful of numbers, each attached to a different door.", [
    rule("criminal, each violation:  up to 3 years, up to $5,000\ncriminal charges:  within 5 years\ncivil suit:  3 years from sale or 2 from discovery, the earlier\nrescission offer:  30 days to answer", "Remember 3-5-5 for the criminal side."),
    p("A buyer who was sold an unregistered security, or lied to, can sue to undo the sale: the price, plus interest, costs and lawyers' fees, less any income received. A firm that finds a mistake can offer the same first. If the buyer turns it down or lets 30 days pass, the right to sue over it is gone."),
    ex("Too late?", [["Sale", "2 years 9 months ago"], ["Discovered", "2 years 3 months ago"]], ["Three years from the sale have not passed.", "Two years from discovery have."], "The earlier limit wins, so it is too late."),
    p("Criminal cases need willfulness, and a prosecutor brings them. Someone who proves they did not know of a rule can be fined for breaking it but not imprisoned. Supervisors and helpers share civil liability unless they show they could not have known."),
    warn("A customer cannot sign away rights under the Act. Any clause that says so is void."),
    key("3 years, $5,000, 5 years to charge. Civil: 3 from sale or 2 from discovery, whichever comes first. Price plus interest, costs and fees, less income."),
    how("nfliab", ["Criminal or civil?", "For civil, work out both clocks and take the earlier.", "For the amount, undo the sale."], "")
  ]);

  /* ---- stage 4: talking to customers ---- */
  lesson("nf_disc", "nfdisc", "What you may tell a customer", "Material facts, no promises", "A fifth of the exam is about what is said to customers, and most of it comes down to true, complete and no guarantees.", [
    p("Disclose anything <b>material</b>: whatever a reasonable investor would want to know before deciding. That includes costs, risks, conflicts, and any control between the firm and the issuer. Leaving out a material fact is fraud just as a false statement is."),
    tbl(["You may say", "You may not say"], [["I am registered in this state", "The state approved me"], ["The parent guarantees the interest, if true", "I will cover your losses"], ["This fund returned 6% last year, if accurate", "It will return 6% this year"], ["SIPC protects you if the firm fails", "SIPC protects you if the price falls"]]),
    p("SIPC covers each separate customer up to $500,000, of which no more than $250,000 may be cash. A fund bought at a bank is not a deposit and is not insured by the FDIC."),
    p("Give a prospectus as it is, with no highlighting. If a slightly larger purchase would lower the sales charge, tell the customer. Keeping quiet is a breakpoint sale."),
    warn("“Guaranteed” may describe only principal, interest or dividends promised by a third party. Never a gain, and never by you."),
    key("Tell all material facts, promise nothing, claim no approval. SIPC: $500,000 with $250,000 cash, for failed firms and not for falling prices."),
    how("nfdisc", ["Would it change a reasonable investor's mind? Disclose it.", "Does the sentence promise a result? Not allowed.", "Does it claim approval? Not allowed."], "")
  ]);
  lesson("nf_acct", "nfacct", "Accounts and agreements", "What has to be in writing, and when", "Discretion, margin and options each have their own paper. The exam asks which one comes first.", [
    p("An order needs three things: which security, buy or sell, and how much. If the customer leaves any of them to you, you need <b>written discretionary authority before the trade</b>. Choosing only the time and price does not."),
    tbl(["Paper", "When"], [["Discretionary authority", "Before the first discretionary trade"], ["Options disclosure document", "At or before approval of the account"], ["Signed options agreement", "Within 15 days after approval"], ["Margin agreement", "Promptly after the first margin trade"]]),
    p("Under Regulation T a customer deposits half the price of a margin purchase. The credit and hypothecation agreements are required. The loan consent, which lets the firm lend out the shares, is the customer's choice."),
    p("Nobody can trade in another person's account without written authority, spouses and lawyers included. When a customer dies, cancel open orders, freeze the account and wait for the legal papers."),
    warn("The firm can sell margined shares without calling first, and a customer can lose more than they put in."),
    key("Security, side, size: any one left to you is discretion, in writing, beforehand. Options document first, signature within 15 days. Margin 50%."),
    how("nfacct", ["For discretion, check security, side and size.", "For options, document first and signature later.", "For someone else's account, is the authority in writing?"], "")
  ]);
  lesson("nf_comm", "nfcomm", "Letters, adverts and social media", "Twenty-five people, thirty days", "The number of readers decides how a message is treated. The app it was sent with decides nothing.", [
    tbl(["Kind", "Who sees it", "Principal"], [["Correspondence", "25 or fewer retail investors in 30 days", "Supervised"], ["Retail communication", "More than 25 in 30 days", "Approved before use"], ["Institutional", "Only institutions", "Procedures"]]),
    p("Every business message must go through a channel the firm can keep and supervise. Texting customers from a private app breaks that rule even if every word is harmless. Broker-dealers keep communications for three years."),
    p("Sharing or liking a client's post adopts it, and it becomes the firm's own communication. A fixed profile is treated like an advert, and a live chat like conversation."),
    p("A website seen in every state is not business in every state if it says where the firm is registered, keeps others from dealing, and gives no personal advice."),
    warn("No disclaimer cures a misleading statement. Rules on testimonials in advisers' advertising are being changed: NASAA has said new questions come in early 2027, so take that topic from your current Knopman material."),
    key("More than 25 retail people in 30 days: approval first. Business messages only on channels the firm keeps. Any written complaint goes to a supervisor."),
    how("nfcomm", ["Count the retail readers in 30 days.", "Is the channel one the firm captures?", "Did someone at the firm adopt it?"], "")
  ]);

  /* ---- stage 5: ethics ---- */
  lesson("nf_comp", "nfcomp", "Pay, prices and best interest", "Commission or markup, never both", "Ethics is a quarter of the exam. Start with what a firm may charge.", [
    p("Acting as <b>agent</b>, the firm finds the other side and earns a commission. Acting as <b>principal</b>, it trades from its own account and earns a markup or markdown. It may not do both on one trade. Charges must be fair for that trade, and unusually high ones must be disclosed beforehand. FINRA's 5% is a guide, not a limit."),
    p("<b>Regulation Best Interest</b> says that a recommendation to a retail customer must be in their best interest, without putting the firm's own first. It has four parts: disclosure, care, conflict of interest and compliance. Cost always matters, but the cheapest product is not always the answer."),
    p("<b>Soft dollars</b> are client commissions used to pay for services. Research qualifies. Rent, furniture, travel and salaries do not."),
    ex("Which account?", [["Customer", "buys and holds, two trades a year"], ["Offered", "a wrap account at 1.5% a year"]], ["The fee pays for advice and trading.", "This customer uses almost none of it."], "Paying commissions costs less, so the wrap account is not in their interest."),
    warn("Sales contests tied to particular securities in a limited time have to go. They are a conflict that disclosure does not cure."),
    key("Agent: commission. Principal: markup. Never both. Best interest: disclosure, care, conflicts, compliance. Soft dollars: research only."),
    how("nfcomp", ["Did the firm use its own inventory?", "Does the charge or product suit this customer?", "For soft dollars, does it help the investment decision?"], "")
  ]);
  lesson("nf_cust", "nfcust", "Customers' money", "Not yours to borrow, hold or mix", "Most of these rules can be guessed if you ask one thing: is the agent getting mixed up with the customer's money?", [
    p("Agents do not borrow from customers or lend to them. The exception on the exam is a customer whose business is lending, such as a bank."),
    p("An agent may share in a customer's profits and losses only with written consent from <b>both</b> the customer and the firm, and in line with what the agent put in. This route is not open to investment advisers."),
    p("Customers' securities are kept apart from the firm's. Mixing them is commingling. A firm may pledge margin shares, but only with the customer's written consent."),
    p("An adviser has <b>custody</b> if it holds client funds or has the power to take them. It then has to tell the Administrator, use a qualified custodian, see that clients get statements at least quarterly, and take a surprise check by an independent accountant each year."),
    warn("Choosing trades is discretion, not custody. A certificate that arrives by mistake goes back to the sender within three business days."),
    key("No loans, unless the customer is a lender. Sharing: both consents in writing, agents only. Custody is holding the money or being able to take it."),
    how("nfcust", ["Is the customer in the business of lending?", "Who has consented, and in writing?", "Could the adviser withdraw the money?"], "")
  ]);
  lesson("nf_trade", "nftrade", "Prohibited trading", "Name the trick", "Learn the names, then spot the behaviour. A profit for the customer never makes it right.", [
    tbl(["Name", "What it is"], [["Churning", "Too much trading for this customer, to earn commissions"], ["Front-running", "Trading ahead of a customer's order"], ["Wash trade", "Buying and selling with no change of owner"], ["Matched orders", "Two parties arranging trades to look busy"], ["Marking the close", "Trading late to move the closing price"], ["Spoofing", "Orders you mean to cancel"], ["Painting the tape", "Any reported activity meant to mislead"]]),
    p("<b>Insider trading</b> needs information that is both material and nonpublic. The person who tips and the person who trades are both liable. If you are given such information, tell your supervisor or compliance, and neither trade on it nor pass it on."),
    p("Suitability is judged for each customer. An unauthorized trade is a violation even when it makes money and the customer is pleased."),
    warn("Arbitrage, buying in one market and selling in another at the same time, is legal. It only sounds like manipulation."),
    key("Churning is about this customer's needs, not a number of trades. Insider: material and nonpublic, tipper and tippee both. Report it inside the firm, and do not trade."),
    how("nftrade", ["Who gains, and who is misled?", "For inside information, test both words.", "For churning, look at the customer's aims."], "")
  ]);
  lesson("nf_conf", "nfconf", "Conflicts and outside business", "Tell the firm first, in writing", "Anything you do for money outside the firm, and any stake the firm has in a trade, has to be on paper before it happens.", [
    p("<b>Selling away</b> is selling securities without the firm's written permission. A paid outside job needs prior written notice to the firm. An account at another firm needs prior written consent."),
    p("If the firm controls the issuer, or is controlled by it, tell the customer before the trade, with written disclosure by completion. An adviser that trades with a client from its own account must disclose it in writing and get consent before completion, every time."),
    p("NASAA's model act on <b>vulnerable adults</b> covers people 65 or older and anyone under adult protective services law. If exploitation is reasonably suspected, tell the state securities regulator and Adult Protective Services promptly. The firm may delay a payment out for up to 15 business days, or 25 if an agency asks. Good-faith reports are protected."),
    warn("Never warn a family member or contact who is themselves suspected."),
    key("Outside sales, jobs and accounts: written, and beforehand. Control relationship: before the trade. Vulnerable adults: 65, two agencies, 15 business days."),
    how("nfconf", ["Is money or a security involved outside the firm?", "Did the disclosure come before the decision?", "For an older customer, who may be told, and who must not?"], "Titles count too: do not call yourself an adviser without being registered as one, or a senior specialist without a real qualification.")
  ]);

  var PATH = [
    { title: "The words", sub: "Start here", blurb: "What a security is, and the Act that all of this comes from.", ids: ["nf_sec"] },
    { title: "Who registers", sub: "35% of the exam", blurb: "Broker-dealers, agents, advisers and their representatives: who is in, who is out, and the paperwork.", ids: ["nf_bd", "nf_ag", "nf_ag2", "nf_ia", "nf_iar", "nf_proc"] },
    { title: "Securities", sub: "9%", blurb: "How a security is registered, and when it does not have to be.", ids: ["nf_sreg", "nf_ex"] },
    { title: "The Administrator", sub: "11%", blurb: "What the state can do, what takes a court, and the numbers for penalties and lawsuits.", ids: ["nf_adm", "nf_liab"] },
    { title: "Talking to customers", sub: "20%", blurb: "Disclosure, account papers, and everything written or posted.", ids: ["nf_disc", "nf_acct", "nf_comm"] },
    { title: "Ethics", sub: "25%", blurb: "Pay, customers' money, prohibited trading and conflicts: the largest section.", ids: ["nf_comp", "nf_cust", "nf_trade", "nf_conf"] }
  ];
  function fx(id, topic, l, name, f, note) { return { id: "nf_" + id + "_f", name: name, topic: topic, lesson: l, f: f, note: note }; }
  var FORMULAS = [
    fx("exam", "The exam", "nf_sec", "The exam itself", "60 scored questions + 5 unscored, 75 minutes, pass at 43", "72%. A retake takes 30 days."),
    fx("reg", "Registration", "nf_proc", "Registration clock", "effective noon, day 30 · expires December 31 · withdrawal 30 days"),
    fx("rec", "Registration", "nf_proc", "Records", "broker-dealer 3 years · adviser 5 years"),
    fx("aum", "Registration", "nf_ia", "Adviser size", "under $100m state · $110m and over SEC · choice between"),
    fx("dem", "Registration", "nf_ia", "Five-client allowance", "no office, 5 or fewer clients, 12 months", "Institutions are not counted. Advisers only, never broker-dealers."),
    fx("lim", "Securities", "nf_ex", "Limited offering", "offers to 10 or fewer, 12 months"),
    fx("crim", "Remedies", "nf_liab", "Criminal", "3 years, $5,000, charged within 5 years"),
    fx("civ", "Remedies", "nf_liab", "Civil suit", "3 years from sale or 2 from discovery, the earlier"),
    fx("ord", "Remedies", "nf_adm", "Orders", "hearing within 15 days · court review within 60"),
    fx("sipc", "Customers", "nf_disc", "SIPC", "$500,000, of which $250,000 cash"),
    fx("sen", "Ethics", "nf_conf", "Vulnerable adults", "65 or older · delay 15 business days, 25 at most")
  ];
  var GLOSSARY = [
    ["Administrator", [], "The state official who enforces the Uniform Securities Act.", "nf_adm"],
    ["blue sky law", ["blue sky laws"], "A state's own securities law.", "nf_sec"],
    ["issuer", [], "Whoever issues, or proposes to issue, a security.", "nf_sec"],
    ["nonissuer transaction", [], "A trade in which the issuer receives none of the money.", "nf_sec"],
    ["institutions", ["institution"], "Banks, insurers, funds, pension plans and similar buyers who need less protection.", "nf_bd"],
    ["federal covered", [], "Under the SEC instead of the states, for registration.", "nf_ia"],
    ["notice filing", [], "Papers and a fee sent to a state by someone it cannot register.", "nf_ia"],
    ["consent to service of process", [], "Lets the Administrator receive legal papers for an applicant. Filed once.", "nf_proc"],
    ["Coordination", ["coordination"], "Registering a security in a state alongside a federal registration.", "nf_sreg"],
    ["Qualification", ["qualification"], "Registering a security in a state with no federal registration beside it.", "nf_sreg"],
    ["rescission", ["rescission offer"], "Undoing a sale: the price back with interest, less income received.", "nf_liab"],
    ["discretion", ["discretionary authority"], "The right to choose the security, the side or the size for a customer.", "nf_acct"],
    ["custody", [], "Holding clients' money or securities, or being able to take them.", "nf_cust"],
    ["commingling", [], "Mixing customers' property with the firm's.", "nf_cust"],
    ["churning", ["Churning"], "Trading more than suits the customer, to earn commissions.", "nf_trade"],
    ["Selling away", ["selling away"], "Selling securities without the firm's written permission.", "nf_conf"],
    ["Soft dollars", ["soft dollars"], "Client commissions used to pay for services such as research.", "nf_comp"]
  ];
  registerCourse({
    id: "s63", name: "Series 63", kind: "cert", lang: "en", glyph: "63",
    tagline: "State securities law for the exam, around your Knopman Marks course.",
    blurb: "Knopman Marks is the main course. Ascend plans its hours up to your exam, keeps your quiz and practice exam scores, shows what is weak, and adds short lessons and questions of its own.",
    lessons: L, path: PATH, drills: NF_DRILLS, formulas: FORMULAS, glossary: GLOSSARY,
    apply: [{ id: "mix", label: "15 mixed questions", min: 15 }, { id: "mock", label: "practice exam", min: 75 }],
    reading: [
      { g: "Your course", items: [["Knopman Marks, Series 63", "Videos, textbook, question bank, flashcards and benchmark exams. Where anything here differs from it, go with Knopman.", "https://knopman.com/series-63"]] },
      { g: "From the people who write the exam", items: [
        ["NASAA, Series 63 FAQ", "Length, passing score, retakes and announced changes.", "https://www.nasaa.org/exams/exam-faqs/series-63-exam/"],
        ["NASAA, exam outline", "Every topic, with the number of questions for each section.", "https://www.nasaa.org/wp-content/uploads/2023/02/Series-63-Outline-June-2023.pdf"],
        ["NASAA, study guide", "The outline again with the rules it refers to.", "https://www.nasaa.org/wp-content/uploads/2023/09/NASAA-Series-63-Exam-Study-Guide.pdf"],
        ["Uniform Securities Act of 1956", "The model law itself, for when a rule seems odd.", "https://www.nasaa.org/wp-content/uploads/2021/09/1956-Uniform-Securities-Act.pdf"],
        ["NASAA, dishonest and unethical practices", "The 2025 list for broker-dealers and agents. A quarter of the exam draws on it.", "https://www.nasaa.org/wp-content/uploads/2025/04/BD-Dishonest-Unethical-BusPrac_FINAL_4-7-25.pdf"],
        ["FINRA, Series 63", "Enrolling and booking.", "https://www.finra.org/registration-exams-ce/qualification-exams/series63"]] }
    ],
    ranks: [{ xp: 0, name: "Applicant" }, { xp: 300, name: "Candidate" }, { xp: 900, name: "Associate" }, { xp: 2000, name: "Registered" }, { xp: 4000, name: "Principal" }]
  });
})();
