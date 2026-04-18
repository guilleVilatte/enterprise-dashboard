/* eslint-disable max-lines */
module.exports = {
    'api': {
        '/bqi/total_sent_emails/': [
            {
                'count': 59
            }
        ],
        '/bqi/total_received_emails/': [
            {
                'count': 35
            }
        ],
        '/bqi/sent_messages_list_by_recipient/': [
            {
                'address': 'foo@bar.com',
                'count': 9
            },
            {
                'address': 'bar@foo.com',
                'count': 2
            },
            {
                'address': 'ford@emailmeter.com',
                'count': 1
            }
        ],
        '/bqi/received_messages_list_by_sender/': [
            {
                'address': 'just@test.com',
                'count': 9
            },
            {
                'address': 'bar@foo.com',
                'count': 8
            },
            {
                'address': 'im@perfect.com',
                'count': 8
            }
        ],
        '/bqi/num_received_emails_by_unit/': {
            'unit=weekd': [
                {
                    'unit': 0,
                    'count': 175
                },
                {
                    'unit': 1,
                    'count': 187
                },
                {
                    'unit': 2,
                    'count': 2
                },
                {
                    'unit': 3,
                    'count': 47
                },
                {
                    'unit': 4,
                    'count': 175
                },
                {
                    'unit': 5,
                    'count': 100
                },
                {
                    'unit': 6,
                    'count': 69
                }
            ],
            'unit=hour': [
                {
                    'unit': 0,
                    'count': 23
                },
                {
                    'unit': 1,
                    'count': 17
                },
                {
                    'unit': 2,
                    'count': 40
                },
                {
                    'unit': 3,
                    'count': 8
                },
                {
                    'unit': 4,
                    'count': 1
                },
                {
                    'unit': 5,
                    'count': 1
                },
                {
                    'unit': 6,
                    'count': 2
                },
                {
                    'unit': 7,
                    'count': 7
                },
                {
                    'unit': 8,
                    'count': 15
                },
                {
                    'unit': 9,
                    'count': 19
                },
                {
                    'unit': 10,
                    'count': 31
                },
                {
                    'unit': 11,
                    'count': 121
                },
                {
                    'unit': 12,
                    'count': 93
                },
                {
                    'unit': 13,
                    'count': 82
                },
                {
                    'unit': 14,
                    'count': 59
                },
                {
                    'unit': 15,
                    'count': 46
                },
                {
                    'unit': 16,
                    'count': 30
                },
                {
                    'unit': 17,
                    'count': 31
                },
                {
                    'unit': 18,
                    'count': 39
                },
                {
                    'unit': 19,
                    'count': 25
                },
                {
                    'unit': 20,
                    'count': 23
                },
                {
                    'unit': 21,
                    'count': 8
                },
                {
                    'unit': 22,
                    'count': 18
                },
                {
                    'unit': 23,
                    'count': 16
                }
            ]
        },
        '/bqi/received_emails_histogram/': {
            'unit=days': [
                {
                    'unit': '20190401',
                    'count': 148
                },
                {
                    'unit': '20190402',
                    'count': 20
                },
                {
                    'unit': '20190403',
                    'count': 91
                },
                {
                    'unit': '20190404',
                    'count': 81
                },
                {
                    'unit': '20190405',
                    'count': 62
                },
                {
                    'unit': '20190406',
                    'count': 48
                },
                {
                    'unit': '20190407',
                    'count': 70
                },
                {
                    'unit': '20190408',
                    'count': 114
                },
                {
                    'unit': '20190409',
                    'count': 37
                },
                {
                    'unit': '20190410',
                    'count': 47
                },
                {
                    'unit': '20190411',
                    'count': 126
                },
                {
                    'unit': '20190412',
                    'count': 25
                },
                {
                    'unit': '20190413',
                    'count': 19
                },
                {
                    'unit': '20190414',
                    'count': 53
                },
                {
                    'unit': '20190415',
                    'count': 124
                },
                {
                    'unit': '20190416',
                    'count': 47
                },
                {
                    'unit': '20190417',
                    'count': 122
                },
                {
                    'unit': '20190418',
                    'count': 58
                },
                {
                    'unit': '20190419',
                    'count': 132
                },
                {
                    'unit': '20190420',
                    'count': 27
                },
                {
                    'unit': '20190421',
                    'count': 9
                },
                {
                    'unit': '20190422',
                    'count': 112
                },
                {
                    'unit': '20190423',
                    'count': 134
                },
                {
                    'unit': '20190424',
                    'count': 87
                },
                {
                    'unit': '20190425',
                    'count': 146
                },
                {
                    'unit': '20190426',
                    'count': 56
                },
                {
                    'unit': '20190427',
                    'count': 13
                },
                {
                    'unit': '20190428',
                    'count': 134
                },
                {
                    'unit': '20190429',
                    'count': 74
                },
                {
                    'unit': '20190430',
                    'count': 48
                }
            ]
        },
        '/bqi/num_sent_emails_by_unit/': {
            'unit=weekd': [
                {
                    'unit': 0,
                    'count': 4
                },
                {
                    'unit': 1,
                    'count': 36
                },
                {
                    'unit': 4,
                    'count': 5
                },
                {
                    'unit': 5,
                    'count': 4
                }
            ],
            'unit=hour': [
                {
                    'unit': 0,
                    'count': 1
                },
                {
                    'unit': 9,
                    'count': 4
                },
                {
                    'unit': 11,
                    'count': 26
                },
                {
                    'unit': 12,
                    'count': 5
                },
                {
                    'unit': 13,
                    'count': 7
                },
                {
                    'unit': 14,
                    'count': 4
                },
                {
                    'unit': 15,
                    'count': 1
                },
                {
                    'unit': 17,
                    'count': 1
                }
            ]
        },
        '/bqi/sent_emails_histogram/': {
            'unit=days': [
                {
                    'unit': '20190401',
                    'count': 1
                },
                {
                    'unit': '20190402',
                    'count': 3
                },
                {
                    'unit': '20190403',
                    'count': 1
                },
                {
                    'unit': '20190404',
                    'count': 0
                },
                {
                    'unit': '20190405',
                    'count': 1
                },
                {
                    'unit': '20190406',
                    'count': 1
                },
                {
                    'unit': '20190407',
                    'count': 2
                },
                {
                    'unit': '20190408',
                    'count': 1
                },
                {
                    'unit': '20190409',
                    'count': 2
                },
                {
                    'unit': '20190410',
                    'count': 0
                },
                {
                    'unit': '20190411',
                    'count': 0
                },
                {
                    'unit': '20190412',
                    'count': 2
                },
                {
                    'unit': '20190413',
                    'count': 2
                },
                {
                    'unit': '20190414',
                    'count': 0
                },
                {
                    'unit': '20190415',
                    'count': 1
                },
                {
                    'unit': '20190416',
                    'count': 2
                },
                {
                    'unit': '20190417',
                    'count': 0
                },
                {
                    'unit': '20190418',
                    'count': 1
                },
                {
                    'unit': '20190419',
                    'count': 2
                },
                {
                    'unit': '20190420',
                    'count': 2
                },
                {
                    'unit': '20190421',
                    'count': 2
                },
                {
                    'unit': '20190422',
                    'count': 2
                },
                {
                    'unit': '20190423',
                    'count': 2
                },
                {
                    'unit': '20190424',
                    'count': 0
                },
                {
                    'unit': '20190425',
                    'count': 0
                },
                {
                    'unit': '20190426',
                    'count': 2
                },
                {
                    'unit': '20190427',
                    'count': 2
                },
                {
                    'unit': '20190428',
                    'count': 1
                },
                {
                    'unit': '20190429',
                    'count': 1
                },
                {
                    'unit': '20190430',
                    'count': 0
                }
            ]
        },
        '/bqi/reply_times/': [
            {
                'min_reply_time': null,
                'max_reply_time': 7498,
                'avg_reply_time': 1597.76,
                'avg_first_reply': 2084.5,
                'total_replied_emails': 17
            }
        ],
        '/bqi/reply_times_histogram/': [
            {
                'intervals_order': 0,
                'intervals': '< 15m',
                'count': 13
            },
            {
                'intervals_order': 1,
                'intervals': '1h',
                'count': 1
            },
            {
                'intervals_order': 2,
                'intervals': '4h',
                'count': 3
            }
        ],
        '/bqi/received_internal_vs_external_emails/': [
            {
                'internal_vs_external': 'external',
                'count': 42
            },
            {
                'internal_vs_external': 'internal',
                'count': 7
            }
        ],
        '/bqi/sent_internal_vs_external_emails/': [
            {
                'internal_vs_external': 'external',
                'count': 24
            },
            {
                'internal_vs_external': 'internal',
                'count': 17
            }
        ],
        '/bqi/new_threads/': [
            {
                'new_threads': 'replies',
                'count': 45
            },
            {
                'new_threads': 'new_threads',
                'count': 4
            }
        ],
        '/bqi/sent_reply_times/': [
            {
                'min_reply_time': 34,
                'max_reply_time': 7528,
                'avg_reply_time': 1720.14,
                'avg_first_reply': 2307.5,
                'total_replied_emails': 13
            }
        ],
        '/bqi/received_direct_messages/': [
            {
                'message_type': 'to',
                'count': 178
            },
            {
                'message_type': 'cc',
                'count': 23
            },
            {
                'message_type': 'others',
                'count': 4
            }
        ],
        '/bqi/top_interactions/': {
            'group_by=address': [
                {
                    'email_address': 'roewq@rks.com',
                    'messages': 22,
                    'received_messages': 12,
                    'sent_messages': 10,
                    'response_time': 0,
                    'best_contact_time': null
                },
                {
                    'email_address': 'alewq@rks.com',
                    'messages': 10,
                    'received_messages': 5,
                    'sent_messages': 5,
                    'response_time': 202387,
                    'best_contact_time': 9
                },
                {
                    'email_address': 'judsa@et.es',
                    'messages': 4,
                    'received_messages': 3,
                    'sent_messages': 1,
                    'response_time': 55966,
                    'best_contact_time': 18
                }
            ],
            'group_by=domain': [
                {
                    'email_address': 'rks.com',
                    'messages': 32,
                    'received_messages': 12,
                    'sent_messages': 20,
                    'response_time': 3585,
                    'best_contact_time': 15
                },
                {
                    'email_address': 'et.es',
                    'messages': 4,
                    'received_messages': 3,
                    'sent_messages': 1,
                    'response_time': 55966,
                    'best_contact_time': 18
                }
            ]
        },
        '/bqi/team_stats/': [
            {
                'gmail_user_id': '117832155499128189536',
                'received': 35,
                'sent': 45,
                'response_rate': 0.23,
                'avg_response': 2000.0,
                'name': 'Angry Koala',
                'email': 'angry@koala.com'
            },
            {
                'gmail_user_id': '117832155499128189436',
                'received': 45,
                'sent': 100,
                'response_rate': 0.53,
                'avg_response': 2500.0,
                'name': 'Ford Prefect',
                'email': 'ford@emailmeter.com'
            }
        ],
        '/bqi/sent_emails_heatmap/': [
            {
                'weekday': 0,
                'hour': 0,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 1,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 2,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 3,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 4,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 5,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 6,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 7,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 8,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 9,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 10,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 11,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 12,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 13,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 14,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 15,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 16,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 17,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 18,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 19,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 20,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 21,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 22,
                'count': 0
            },
            {
                'weekday': 0,
                'hour': 23,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 0,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 1,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 2,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 3,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 4,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 5,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 6,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 7,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 8,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 9,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 10,
                'count': 3
            },
            {
                'weekday': 1,
                'hour': 11,
                'count': 3
            },
            {
                'weekday': 1,
                'hour': 12,
                'count': 4
            },
            {
                'weekday': 1,
                'hour': 13,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 14,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 15,
                'count': 1
            },
            {
                'weekday': 1,
                'hour': 16,
                'count': 2
            },
            {
                'weekday': 1,
                'hour': 17,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 18,
                'count': 1
            },
            {
                'weekday': 1,
                'hour': 19,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 20,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 21,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 22,
                'count': 0
            },
            {
                'weekday': 1,
                'hour': 23,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 0,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 1,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 2,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 3,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 4,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 5,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 6,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 7,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 8,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 9,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 10,
                'count': 1
            },
            {
                'weekday': 2,
                'hour': 11,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 12,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 13,
                'count': 2
            },
            {
                'weekday': 2,
                'hour': 14,
                'count': 2
            },
            {
                'weekday': 2,
                'hour': 15,
                'count': 1
            },
            {
                'weekday': 2,
                'hour': 16,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 17,
                'count': 2
            },
            {
                'weekday': 2,
                'hour': 18,
                'count': 1
            },
            {
                'weekday': 2,
                'hour': 19,
                'count': 2
            },
            {
                'weekday': 2,
                'hour': 20,
                'count': 1
            },
            {
                'weekday': 2,
                'hour': 21,
                'count': 0
            },
            {
                'weekday': 2,
                'hour': 22,
                'count': 1
            },
            {
                'weekday': 2,
                'hour': 23,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 0,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 1,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 2,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 3,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 4,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 5,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 6,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 7,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 8,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 9,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 10,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 11,
                'count': 1
            },
            {
                'weekday': 3,
                'hour': 12,
                'count': 1
            },
            {
                'weekday': 3,
                'hour': 13,
                'count': 3
            },
            {
                'weekday': 3,
                'hour': 14,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 15,
                'count': 1
            },
            {
                'weekday': 3,
                'hour': 16,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 17,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 18,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 19,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 20,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 21,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 22,
                'count': 0
            },
            {
                'weekday': 3,
                'hour': 23,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 0,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 1,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 2,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 3,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 4,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 5,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 6,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 7,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 8,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 9,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 10,
                'count': 1
            },
            {
                'weekday': 4,
                'hour': 11,
                'count': 1
            },
            {
                'weekday': 4,
                'hour': 12,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 13,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 14,
                'count': 1
            },
            {
                'weekday': 4,
                'hour': 15,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 16,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 17,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 18,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 19,
                'count': 1
            },
            {
                'weekday': 4,
                'hour': 20,
                'count': 0
            },
            {
                'weekday': 4,
                'hour': 21,
                'count': 1
            },
            {
                'weekday': 4,
                'hour': 22,
                'count': 1
            },
            {
                'weekday': 4,
                'hour': 23,
                'count': 1
            },
            {
                'weekday': 5,
                'hour': 0,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 1,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 2,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 3,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 4,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 5,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 6,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 7,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 8,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 9,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 10,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 11,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 12,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 13,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 14,
                'count': 1
            },
            {
                'weekday': 5,
                'hour': 15,
                'count': 1
            },
            {
                'weekday': 5,
                'hour': 16,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 17,
                'count': 1
            },
            {
                'weekday': 5,
                'hour': 18,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 19,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 20,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 21,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 22,
                'count': 0
            },
            {
                'weekday': 5,
                'hour': 23,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 0,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 1,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 2,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 3,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 4,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 5,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 6,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 7,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 8,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 9,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 10,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 11,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 12,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 13,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 14,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 15,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 16,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 17,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 18,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 19,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 20,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 21,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 22,
                'count': 0
            },
            {
                'weekday': 6,
                'hour': 23,
                'count': 0
            }
        ],
        '/bqi/received_emails_heatmap/': [
            {
                'weekday': 0,
                'hour': 0,
                'count': 20
            },
            {
                'weekday': 0,
                'hour': 1,
                'count': 18
            },
            {
                'weekday': 0,
                'hour': 2,
                'count': 12
            },
            {
                'weekday': 0,
                'hour': 3,
                'count': 6
            },
            {
                'weekday': 0,
                'hour': 4,
                'count': 4
            },
            {
                'weekday': 0,
                'hour': 5,
                'count': 16
            },
            {
                'weekday': 0,
                'hour': 6,
                'count': 1
            },
            {
                'weekday': 0,
                'hour': 7,
                'count': 7
            },
            {
                'weekday': 0,
                'hour': 8,
                'count': 4
            },
            {
                'weekday': 0,
                'hour': 9,
                'count': 7
            },
            {
                'weekday': 0,
                'hour': 10,
                'count': 11
            },
            {
                'weekday': 0,
                'hour': 11,
                'count': 26
            },
            {
                'weekday': 0,
                'hour': 12,
                'count': 40
            },
            {
                'weekday': 0,
                'hour': 13,
                'count': 28
            },
            {
                'weekday': 0,
                'hour': 14,
                'count': 26
            },
            {
                'weekday': 0,
                'hour': 15,
                'count': 46
            },
            {
                'weekday': 0,
                'hour': 16,
                'count': 30
            },
            {
                'weekday': 0,
                'hour': 17,
                'count': 24
            },
            {
                'weekday': 0,
                'hour': 18,
                'count': 21
            },
            {
                'weekday': 0,
                'hour': 19,
                'count': 23
            },
            {
                'weekday': 0,
                'hour': 20,
                'count': 20
            },
            {
                'weekday': 0,
                'hour': 21,
                'count': 19
            },
            {
                'weekday': 0,
                'hour': 22,
                'count': 15
            },
            {
                'weekday': 0,
                'hour': 23,
                'count': 12
            },
            {
                'weekday': 1,
                'hour': 0,
                'count': 17
            },
            {
                'weekday': 1,
                'hour': 1,
                'count': 32
            },
            {
                'weekday': 1,
                'hour': 2,
                'count': 47
            },
            {
                'weekday': 1,
                'hour': 3,
                'count': 16
            },
            {
                'weekday': 1,
                'hour': 4,
                'count': 34
            },
            {
                'weekday': 1,
                'hour': 5,
                'count': 20
            },
            {
                'weekday': 1,
                'hour': 6,
                'count': 35
            },
            {
                'weekday': 1,
                'hour': 7,
                'count': 47
            },
            {
                'weekday': 1,
                'hour': 8,
                'count': 34
            },
            {
                'weekday': 1,
                'hour': 9,
                'count': 60
            },
            {
                'weekday': 1,
                'hour': 10,
                'count': 96
            },
            {
                'weekday': 1,
                'hour': 11,
                'count': 270
            },
            {
                'weekday': 1,
                'hour': 12,
                'count': 193
            },
            {
                'weekday': 1,
                'hour': 13,
                'count': 196
            },
            {
                'weekday': 1,
                'hour': 14,
                'count': 199
            },
            {
                'weekday': 1,
                'hour': 15,
                'count': 226
            },
            {
                'weekday': 1,
                'hour': 16,
                'count': 162
            },
            {
                'weekday': 1,
                'hour': 17,
                'count': 198
            },
            {
                'weekday': 1,
                'hour': 18,
                'count': 127
            },
            {
                'weekday': 1,
                'hour': 19,
                'count': 97
            },
            {
                'weekday': 1,
                'hour': 20,
                'count': 56
            },
            {
                'weekday': 1,
                'hour': 21,
                'count': 63
            },
            {
                'weekday': 1,
                'hour': 22,
                'count': 52
            },
            {
                'weekday': 1,
                'hour': 23,
                'count': 32
            },
            {
                'weekday': 2,
                'hour': 0,
                'count': 32
            },
            {
                'weekday': 2,
                'hour': 1,
                'count': 25
            },
            {
                'weekday': 2,
                'hour': 2,
                'count': 18
            },
            {
                'weekday': 2,
                'hour': 3,
                'count': 22
            },
            {
                'weekday': 2,
                'hour': 4,
                'count': 18
            },
            {
                'weekday': 2,
                'hour': 5,
                'count': 19
            },
            {
                'weekday': 2,
                'hour': 6,
                'count': 37
            },
            {
                'weekday': 2,
                'hour': 7,
                'count': 17
            },
            {
                'weekday': 2,
                'hour': 8,
                'count': 29
            },
            {
                'weekday': 2,
                'hour': 9,
                'count': 83
            },
            {
                'weekday': 2,
                'hour': 10,
                'count': 114
            },
            {
                'weekday': 2,
                'hour': 11,
                'count': 185
            },
            {
                'weekday': 2,
                'hour': 12,
                'count': 211
            },
            {
                'weekday': 2,
                'hour': 13,
                'count': 146
            },
            {
                'weekday': 2,
                'hour': 14,
                'count': 102
            },
            {
                'weekday': 2,
                'hour': 15,
                'count': 140
            },
            {
                'weekday': 2,
                'hour': 16,
                'count': 193
            },
            {
                'weekday': 2,
                'hour': 17,
                'count': 156
            },
            {
                'weekday': 2,
                'hour': 18,
                'count': 117
            },
            {
                'weekday': 2,
                'hour': 19,
                'count': 127
            },
            {
                'weekday': 2,
                'hour': 20,
                'count': 78
            },
            {
                'weekday': 2,
                'hour': 21,
                'count': 63
            },
            {
                'weekday': 2,
                'hour': 22,
                'count': 48
            },
            {
                'weekday': 2,
                'hour': 23,
                'count': 33
            },
            {
                'weekday': 3,
                'hour': 0,
                'count': 46
            },
            {
                'weekday': 3,
                'hour': 1,
                'count': 26
            },
            {
                'weekday': 3,
                'hour': 2,
                'count': 31
            },
            {
                'weekday': 3,
                'hour': 3,
                'count': 25
            },
            {
                'weekday': 3,
                'hour': 4,
                'count': 66
            },
            {
                'weekday': 3,
                'hour': 5,
                'count': 31
            },
            {
                'weekday': 3,
                'hour': 6,
                'count': 24
            },
            {
                'weekday': 3,
                'hour': 7,
                'count': 32
            },
            {
                'weekday': 3,
                'hour': 8,
                'count': 21
            },
            {
                'weekday': 3,
                'hour': 9,
                'count': 46
            },
            {
                'weekday': 3,
                'hour': 10,
                'count': 100
            },
            {
                'weekday': 3,
                'hour': 11,
                'count': 145
            },
            {
                'weekday': 3,
                'hour': 12,
                'count': 153
            },
            {
                'weekday': 3,
                'hour': 13,
                'count': 137
            },
            {
                'weekday': 3,
                'hour': 14,
                'count': 124
            },
            {
                'weekday': 3,
                'hour': 15,
                'count': 202
            },
            {
                'weekday': 3,
                'hour': 16,
                'count': 362
            },
            {
                'weekday': 3,
                'hour': 17,
                'count': 208
            },
            {
                'weekday': 3,
                'hour': 18,
                'count': 122
            },
            {
                'weekday': 3,
                'hour': 19,
                'count': 70
            },
            {
                'weekday': 3,
                'hour': 20,
                'count': 62
            },
            {
                'weekday': 3,
                'hour': 21,
                'count': 50
            },
            {
                'weekday': 3,
                'hour': 22,
                'count': 64
            },
            {
                'weekday': 3,
                'hour': 23,
                'count': 67
            },
            {
                'weekday': 4,
                'hour': 0,
                'count': 61
            },
            {
                'weekday': 4,
                'hour': 1,
                'count': 28
            },
            {
                'weekday': 4,
                'hour': 2,
                'count': 25
            },
            {
                'weekday': 4,
                'hour': 3,
                'count': 36
            },
            {
                'weekday': 4,
                'hour': 4,
                'count': 24
            },
            {
                'weekday': 4,
                'hour': 5,
                'count': 24
            },
            {
                'weekday': 4,
                'hour': 6,
                'count': 25
            },
            {
                'weekday': 4,
                'hour': 7,
                'count': 16
            },
            {
                'weekday': 4,
                'hour': 8,
                'count': 35
            },
            {
                'weekday': 4,
                'hour': 9,
                'count': 58
            },
            {
                'weekday': 4,
                'hour': 10,
                'count': 106
            },
            {
                'weekday': 4,
                'hour': 11,
                'count': 116
            },
            {
                'weekday': 4,
                'hour': 12,
                'count': 156
            },
            {
                'weekday': 4,
                'hour': 13,
                'count': 148
            },
            {
                'weekday': 4,
                'hour': 14,
                'count': 110
            },
            {
                'weekday': 4,
                'hour': 15,
                'count': 119
            },
            {
                'weekday': 4,
                'hour': 16,
                'count': 149
            },
            {
                'weekday': 4,
                'hour': 17,
                'count': 125
            },
            {
                'weekday': 4,
                'hour': 18,
                'count': 95
            },
            {
                'weekday': 4,
                'hour': 19,
                'count': 79
            },
            {
                'weekday': 4,
                'hour': 20,
                'count': 72
            },
            {
                'weekday': 4,
                'hour': 21,
                'count': 104
            },
            {
                'weekday': 4,
                'hour': 22,
                'count': 57
            },
            {
                'weekday': 4,
                'hour': 23,
                'count': 71
            },
            {
                'weekday': 5,
                'hour': 0,
                'count': 33
            },
            {
                'weekday': 5,
                'hour': 1,
                'count': 42
            },
            {
                'weekday': 5,
                'hour': 2,
                'count': 46
            },
            {
                'weekday': 5,
                'hour': 3,
                'count': 27
            },
            {
                'weekday': 5,
                'hour': 4,
                'count': 29
            },
            {
                'weekday': 5,
                'hour': 5,
                'count': 50
            },
            {
                'weekday': 5,
                'hour': 6,
                'count': 45
            },
            {
                'weekday': 5,
                'hour': 7,
                'count': 48
            },
            {
                'weekday': 5,
                'hour': 8,
                'count': 54
            },
            {
                'weekday': 5,
                'hour': 9,
                'count': 86
            },
            {
                'weekday': 5,
                'hour': 10,
                'count': 100
            },
            {
                'weekday': 5,
                'hour': 11,
                'count': 142
            },
            {
                'weekday': 5,
                'hour': 12,
                'count': 150
            },
            {
                'weekday': 5,
                'hour': 13,
                'count': 110
            },
            {
                'weekday': 5,
                'hour': 14,
                'count': 111
            },
            {
                'weekday': 5,
                'hour': 15,
                'count': 145
            },
            {
                'weekday': 5,
                'hour': 16,
                'count': 158
            },
            {
                'weekday': 5,
                'hour': 17,
                'count': 154
            },
            {
                'weekday': 5,
                'hour': 18,
                'count': 73
            },
            {
                'weekday': 5,
                'hour': 19,
                'count': 46
            },
            {
                'weekday': 5,
                'hour': 20,
                'count': 58
            },
            {
                'weekday': 5,
                'hour': 21,
                'count': 48
            },
            {
                'weekday': 5,
                'hour': 22,
                'count': 39
            },
            {
                'weekday': 5,
                'hour': 23,
                'count': 52
            },
            {
                'weekday': 6,
                'hour': 0,
                'count': 30
            },
            {
                'weekday': 6,
                'hour': 1,
                'count': 32
            },
            {
                'weekday': 6,
                'hour': 2,
                'count': 28
            },
            {
                'weekday': 6,
                'hour': 3,
                'count': 30
            },
            {
                'weekday': 6,
                'hour': 4,
                'count': 16
            },
            {
                'weekday': 6,
                'hour': 5,
                'count': 6
            },
            {
                'weekday': 6,
                'hour': 6,
                'count': 12
            },
            {
                'weekday': 6,
                'hour': 7,
                'count': 63
            },
            {
                'weekday': 6,
                'hour': 8,
                'count': 13
            },
            {
                'weekday': 6,
                'hour': 9,
                'count': 31
            },
            {
                'weekday': 6,
                'hour': 10,
                'count': 17
            },
            {
                'weekday': 6,
                'hour': 11,
                'count': 33
            },
            {
                'weekday': 6,
                'hour': 12,
                'count': 19
            },
            {
                'weekday': 6,
                'hour': 13,
                'count': 28
            },
            {
                'weekday': 6,
                'hour': 14,
                'count': 52
            },
            {
                'weekday': 6,
                'hour': 15,
                'count': 29
            },
            {
                'weekday': 6,
                'hour': 16,
                'count': 14
            },
            {
                'weekday': 6,
                'hour': 17,
                'count': 51
            },
            {
                'weekday': 6,
                'hour': 18,
                'count': 41
            },
            {
                'weekday': 6,
                'hour': 19,
                'count': 29
            },
            {
                'weekday': 6,
                'hour': 20,
                'count': 22
            },
            {
                'weekday': 6,
                'hour': 21,
                'count': 28
            },
            {
                'weekday': 6,
                'hour': 22,
                'count': 19
            },
            {
                'weekday': 6,
                'hour': 23,
                'count': 23
            }
        ],
        '/bqi/suggestions': [
            { 'email': 'su@amranhav.tp', 'name': 'Olga Yates' },
            { 'email': 'kazarzug@um.fj', 'name': 'Charles Harrison' },
            { 'email': 'rez@gin.su', 'name': 'Dean Stanley' },
            { 'email': 'ubu@apeamti.zm', 'name': 'Elnora Delgado' },
            { 'email': 'eb@pazubso.vg', 'name': 'Willie Mendoza' },
            { 'email': 'wucol@ugobow.bj', 'name': 'Lillian Montgomery' }
        ],
        '/bqi/yearly2022-suggestions': [
            { 'email': 'su@amranhav.tp', 'name': 'Olga Yates' },
            { 'email': 'kazarzug@um.fj', 'name': 'Charles Harrison' },
            { 'email': 'rez@gin.su', 'name': 'Dean Stanley' },
            { 'email': 'ubu@apeamti.zm', 'name': 'Elnora Delgado' },
            { 'email': 'eb@pazubso.vg', 'name': 'Willie Mendoza' },
            { 'email': 'wucol@ugobow.bj', 'name': 'Lillian Montgomery' }
        ],
        '/bqi/response_time_trends': [
            {
                'date': '20200410',
                'avg_reply_time': 0
            },
            {
                'date': '20200411',
                'avg_reply_time': 0
            },
            {
                'date': '20200412',
                'avg_reply_time': 0
            },
            {
                'date': '20200413',
                'avg_reply_time': 0
            },
            {
                'date': '20200414',
                'avg_reply_time': 0
            },
            {
                'date': '20200415',
                'avg_reply_time': 0
            },
            {
                'date': '20200416',
                'avg_reply_time': 4076
            },
            {
                'date': '20200417',
                'avg_reply_time': 3978
            },
            {
                'date': '20200418',
                'avg_reply_time': 15135
            },
            {
                'date': '20200419',
                'avg_reply_time': 16047
            },
            {
                'date': '20200420',
                'avg_reply_time': 11912
            },
            {
                'date': '20200421',
                'avg_reply_time': 18435
            }
        ]
    }
};
