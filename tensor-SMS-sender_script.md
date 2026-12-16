curl --request POST \
     --url https://api.brevo.com/v3/transactionalSMS/send \
     --header 'accept: application/json' \
     --header 'api-key: *************' \
     --header 'content-type: application/json' \
     --data '
{
  "sender": "MyShop",
  "recipient": "+250782028955",
  "content": "Enter this code:CAAA08 to validate your ldaccount",
  "type": "transactional",
  "tag": "accountValidation",
  "webUrl": "https://webhook.site/100lyyx1",
  "unicodeEnabled": true,
  "organisationPrefix": "MyCompany"
}
'

